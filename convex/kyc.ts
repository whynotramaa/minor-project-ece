import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { v } from "convex/values";

const agentBusinessTypeValidator = v.union(
  v.literal("individual"),
  v.literal("company"),
  v.literal("partnership"),
);

const kycDocumentTypeValidator = v.union(
  v.literal("pan_card"),
  v.literal("profile_photo"),
  v.literal("agency_logo"),
  v.literal("business_proof"),
);

const adminQueueStatusFilterValidator = v.union(
  v.literal("all"),
  v.literal("draft"),
  v.literal("submitted"),
  v.literal("pending"),
  v.literal("approved"),
  v.literal("rejected"),
);

const reviewDecisionValidator = v.union(v.literal("approved"), v.literal("rejected"));

type ConvexCtx = QueryCtx | MutationCtx;
type UserRole = "student" | "warden" | "staffs" | "admin";
type KycStatus = "draft" | "submitted" | "pending" | "approved" | "rejected";
type KycDocumentType = "pan_card" | "profile_photo" | "agency_logo" | "business_proof";

const MAX_KYC_UPLOAD_BYTES = 5 * 1024 * 1024;

const ALLOWED_DOCUMENT_MIME_TYPES: Record<KycDocumentType, ReadonlyArray<string>> = {
  pan_card: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  profile_photo: ["image/jpeg", "image/png", "image/webp"],
  agency_logo: ["image/jpeg", "image/png", "image/webp"],
  business_proof: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
};

const KYC_STATUS_TRANSITIONS: Record<KycStatus, ReadonlyArray<KycStatus>> = {
  draft: ["submitted"],
  submitted: ["pending"],
  pending: ["approved", "rejected"],
  approved: [],
  rejected: ["draft", "submitted"],
};

function ensureRole(role: UserRole, allowed: ReadonlyArray<UserRole>) {
  if (!allowed.includes(role)) {
    throw new Error("Forbidden");
  }
}

function toOptional(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function normalizeContentType(contentType: string | undefined): string | undefined {
  if (!contentType) {
    return undefined;
  }

  return contentType.toLowerCase().split(";")[0].trim();
}

function assertDocumentMimeType(documentType: KycDocumentType, contentType: string | undefined) {
  const normalized = normalizeContentType(contentType);
  const allowed = ALLOWED_DOCUMENT_MIME_TYPES[documentType];

  if (!normalized || !allowed.includes(normalized)) {
    throw new Error(
      `Unsupported document format for ${documentType}. Allowed: ${allowed.join(", ")}.`,
    );
  }
}

async function requireCurrentUserDoc(ctx: ConvexCtx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    throw new Error("Not authenticated");
  }

  const authUserIds = [identity.tokenIdentifier, identity.subject].filter(
    (value): value is string => Boolean(value),
  );

  let user = null;

  for (const authUserId of authUserIds) {
    user = await ctx.db
      .query("users")
      .withIndex("by_authUserId", (q) => q.eq("authUserId", authUserId))
      .unique();

    if (user) {
      break;
    }
  }

  if (!user) {
    throw new Error("User profile not found");
  }

  return user;
}

async function requireAgentDraftEditableRecord(ctx: MutationCtx, user: Doc<"users">) {
  const existing = await ctx.db
    .query("wardens")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .unique();

  if (!existing) {
    return await ensureAgentRecord(ctx, user);
  }

  if (existing.kycStatus === "submitted" || existing.kycStatus === "pending") {
    throw new Error("KYC is currently under review and cannot be edited.");
  }

  if (existing.kycStatus === "approved") {
    throw new Error("KYC has already been approved and cannot be edited.");
  }

  return existing;
}

async function ensureAgentRecord(ctx: MutationCtx, user: Doc<"users">) {
  const existing = await ctx.db
    .query("wardens")
    .withIndex("by_userId", (q) => q.eq("userId", user._id))
    .unique();

  if (existing) {
    return existing;
  }

  const wardenProfile =
    user.role === "warden"
      ? await ctx.db
        .query("agent_profiles")
        .withIndex("by_userId", (q) => q.eq("userId", user._id))
        .unique()
      : null;

  const studentProfile =
    user.role === "student"
      ? await ctx.db
        .query("traveller_profiles")
        .withIndex("by_userId", (q) => q.eq("userId", user._id))
        .unique()
      : null;

  const now = Date.now();
  const agentId = await ctx.db.insert("wardens", {
    userId: user._id,
    fullName: wardenProfile?.fullName ?? user.fullName,
    dateOfBirth: wardenProfile?.dateOfBirth ?? studentProfile?.dateOfBirth,
    phoneNumber: wardenProfile?.phoneNumber ?? user.phone,
    email: user.email,
    agencyName: wardenProfile?.agencyName,
    businessType: wardenProfile?.businessType,
    yearsInBusiness: wardenProfile?.yearsInBusiness,
    businessDescription: wardenProfile?.businessDescription,
    officeAddress: wardenProfile?.officeAddress,
    panNumber:
      wardenProfile?.panNumber ??
      (studentProfile?.idProofType === "pan" ? studentProfile.idProofNumber : undefined),
    gstNumber: wardenProfile?.gstNumber,
    businessRegistrationNumber: wardenProfile?.businessRegistrationNumber,
    accountHolderName: wardenProfile?.accountHolderName,
    bankAccountNumber: wardenProfile?.bankAccountNumber,
    ifscCode: wardenProfile?.ifscCode,
    bankName: wardenProfile?.bankName,
    upiId: wardenProfile?.upiId,
    termsAccepted: false,
    kycStep: 1,
    kycStatus: "draft",
    createdAt: now,
    updatedAt: now,
  });

  const created = await ctx.db.get(agentId);
  if (!created) {
    throw new Error("Unable to create KYC profile");
  }

  return created;
}

async function recordAuditLog(
  ctx: MutationCtx,
  args: {
    agentId: Doc<"wardens">["_id"];
    actorUserId: Doc<"users">["_id"];
    eventType:
    | "status_transition"
    | "document_uploaded"
    | "document_removed"
    | "submitted"
    | "approved"
    | "rejected";
    fromStatus?: KycStatus;
    toStatus?: KycStatus;
    documentType?: KycDocumentType;
    reason?: string;
    createdAt?: number;
  },
) {
  await ctx.db.insert("kyc_audit_logs", {
    agentId: args.agentId,
    actorUserId: args.actorUserId,
    eventType: args.eventType,
    fromStatus: args.fromStatus,
    toStatus: args.toStatus,
    documentType: args.documentType,
    reason: args.reason,
    createdAt: args.createdAt ?? Date.now(),
  });
}

async function transitionKycStatus(
  ctx: MutationCtx,
  args: {
    warden: Doc<"wardens">;
    actorUser: Doc<"users">;
    nextStatus: KycStatus;
    reason?: string;
  },
) {
  const allowedTransitions = KYC_STATUS_TRANSITIONS[args.warden.kycStatus as KycStatus] ?? [];
  if (!allowedTransitions.includes(args.nextStatus)) {
    throw new Error(`Invalid KYC status transition: ${args.warden.kycStatus} -> ${args.nextStatus}`);
  }

  const now = Date.now();
  const patch: {
    kycStatus: KycStatus;
    updatedAt: number;
    submittedAt?: number;
    reviewedAt?: number;
    reviewedByUserId?: Doc<"users">["_id"];
    reviewReason?: string;
  } = {
    kycStatus: args.nextStatus,
    updatedAt: now,
  };

  if (args.nextStatus === "draft") {
    patch.submittedAt = undefined;
    patch.reviewedAt = undefined;
    patch.reviewedByUserId = undefined;
    patch.reviewReason = undefined;
  }

  if (args.nextStatus === "submitted") {
    patch.submittedAt = now;
    patch.reviewedAt = undefined;
    patch.reviewedByUserId = undefined;
    patch.reviewReason = undefined;
  }

  if (args.nextStatus === "pending") {
    patch.reviewedAt = undefined;
    patch.reviewedByUserId = undefined;
    patch.reviewReason = undefined;
  }

  if (args.nextStatus === "approved" || args.nextStatus === "rejected") {
    patch.reviewedAt = now;
    patch.reviewedByUserId = args.actorUser._id;
    patch.reviewReason = toOptional(args.reason);
  }

  await ctx.db.patch(args.warden._id, patch);

  const transitionEventType =
    args.nextStatus === "submitted"
      ? "submitted"
      : args.nextStatus === "approved"
        ? "approved"
        : args.nextStatus === "rejected"
          ? "rejected"
          : "status_transition";

  await recordAuditLog(ctx, {
    agentId: args.warden._id,
    actorUserId: args.actorUser._id,
    eventType: transitionEventType,
    fromStatus: args.warden.kycStatus as KycStatus,
    toStatus: args.nextStatus,
    reason: toOptional(args.reason),
    createdAt: now,
  });

  const updated = await ctx.db.get(args.warden._id);
  if (!updated) {
    throw new Error("KYC profile not found after status transition");
  }

  return updated;
}

function validateSubmitReadiness(warden: Doc<"wardens">, documents: Array<Doc<"kyc_documents">>) {
  const missingFields: string[] = [];

  const role = warden.agencyName ? "warden" : "student";

  if (!warden.fullName) missingFields.push("fullName");
  if (!warden.dateOfBirth) missingFields.push("dateOfBirth");
  if (!warden.email) missingFields.push("email");

  if (role === "warden") {
    if (!warden.agencyName) missingFields.push("hostelName");
    if (!warden.businessDescription) missingFields.push("departmentName");
  }

  if (!warden.termsAccepted) missingFields.push("termsAccepted");

  const uploadedTypes = new Set(documents.map((doc) => doc.documentType));
  const requiredDocTypes =
    role === "warden"
      ? (["pan_card", "profile_photo", "agency_logo"] as const)
      : (["pan_card", "profile_photo"] as const);

  for (const requiredDocType of requiredDocTypes) {
    if (!uploadedTypes.has(requiredDocType)) {
      missingFields.push(`document:${requiredDocType}`);
    }
  }

  if (missingFields.length > 0) {
    throw new Error(`KYC submission is incomplete. Missing: ${missingFields.join(", ")}`);
  }
}

export const getMyAgentKyc = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden", "student"]);

    const wardenProfile =
      user.role === "warden"
        ? await ctx.db
          .query("agent_profiles")
          .withIndex("by_userId", (q) => q.eq("userId", user._id))
          .unique()
        : null;

    const studentProfile =
      user.role === "student"
        ? await ctx.db
          .query("traveller_profiles")
          .withIndex("by_userId", (q) => q.eq("userId", user._id))
          .unique()
        : null;

    const warden = await ctx.db
      .query("wardens")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    const documents = warden
      ? await ctx.db
        .query("kyc_documents")
        .withIndex("by_agentId_and_createdAt", (q) => q.eq("agentId", warden._id))
        .order("desc")
        .take(12)
      : [];

    const documentsWithUrls = await Promise.all(
      documents.map(async (document) => ({
        ...document,
        url: await ctx.storage.getUrl(document.storageId),
      })),
    );

    return {
      role: user.role,
      warden,
      profileDefaults: {
        fullName: wardenProfile?.fullName ?? user.fullName,
        dateOfBirth: wardenProfile?.dateOfBirth ?? studentProfile?.dateOfBirth,
        phoneNumber: wardenProfile?.phoneNumber ?? user.phone,
        email: user.email,
        agencyName: wardenProfile?.agencyName,
        businessType: wardenProfile?.businessType,
        yearsInBusiness: wardenProfile?.yearsInBusiness,
        businessDescription: wardenProfile?.businessDescription,
        officeAddress: wardenProfile?.officeAddress,
        panNumber:
          wardenProfile?.panNumber ??
          (studentProfile?.idProofType === "pan" ? studentProfile.idProofNumber : undefined),
        gstNumber: wardenProfile?.gstNumber,
        businessRegistrationNumber: wardenProfile?.businessRegistrationNumber,
        accountHolderName: wardenProfile?.accountHolderName,
        bankAccountNumber: wardenProfile?.bankAccountNumber,
        ifscCode: wardenProfile?.ifscCode,
        bankName: wardenProfile?.bankName,
        upiId: wardenProfile?.upiId,
      },
      documents: documentsWithUrls,
      uploadConstraints: {
        maxFileSizeBytes: MAX_KYC_UPLOAD_BYTES,
        allowedMimeTypes: ALLOWED_DOCUMENT_MIME_TYPES,
      },
    };
  },
});

export const saveMyAgentKycDraft = mutation({
  args: {
    fullName: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    email: v.optional(v.string()),
    agencyName: v.optional(v.string()),
    businessType: v.optional(agentBusinessTypeValidator),
    yearsInBusiness: v.optional(v.number()),
    businessDescription: v.optional(v.string()),
    officeAddress: v.optional(v.string()),
    panNumber: v.optional(v.string()),
    gstNumber: v.optional(v.string()),
    businessRegistrationNumber: v.optional(v.string()),
    accountHolderName: v.optional(v.string()),
    bankAccountNumber: v.optional(v.string()),
    ifscCode: v.optional(v.string()),
    bankName: v.optional(v.string()),
    upiId: v.optional(v.string()),
    termsAccepted: v.boolean(),
    kycStep: v.number(),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden", "student"]);

    const warden = await requireAgentDraftEditableRecord(ctx, user);
    const now = Date.now();

    const patch: {
      fullName?: string;
      dateOfBirth?: string;
      phoneNumber?: string;
      email?: string;
      agencyName?: string;
      businessType?: "individual" | "company" | "partnership";
      yearsInBusiness?: number;
      businessDescription?: string;
      officeAddress?: string;
      panNumber?: string;
      gstNumber?: string;
      businessRegistrationNumber?: string;
      accountHolderName?: string;
      bankAccountNumber?: string;
      ifscCode?: string;
      bankName?: string;
      upiId?: string;
      termsAccepted: boolean;
      kycStep: number;
      kycStatus: KycStatus;
      reviewReason?: string;
      reviewedAt?: number;
      reviewedByUserId?: Doc<"users">["_id"];
      updatedAt: number;
    } = {
      fullName: toOptional(args.fullName),
      dateOfBirth: toOptional(args.dateOfBirth),
      phoneNumber: toOptional(args.phoneNumber),
      email: toOptional(args.email) ?? user.email,
      agencyName: toOptional(args.agencyName),
      businessType: args.businessType,
      yearsInBusiness: args.yearsInBusiness,
      businessDescription: toOptional(args.businessDescription),
      officeAddress: toOptional(args.officeAddress),
      panNumber: toOptional(args.panNumber),
      gstNumber: toOptional(args.gstNumber),
      businessRegistrationNumber: toOptional(args.businessRegistrationNumber),
      accountHolderName: toOptional(args.accountHolderName),
      bankAccountNumber: toOptional(args.bankAccountNumber),
      ifscCode: toOptional(args.ifscCode),
      bankName: toOptional(args.bankName),
      upiId: toOptional(args.upiId),
      termsAccepted: args.termsAccepted,
      kycStep: Math.min(Math.max(args.kycStep, 1), 5),
      kycStatus: warden.kycStatus === "rejected" ? "draft" : (warden.kycStatus as KycStatus),
      reviewReason: warden.kycStatus === "rejected" ? undefined : warden.reviewReason,
      reviewedAt: warden.kycStatus === "rejected" ? undefined : warden.reviewedAt,
      reviewedByUserId: warden.kycStatus === "rejected" ? undefined : warden.reviewedByUserId,
      updatedAt: now,
    };

    await ctx.db.patch(warden._id, patch);

    if (warden.kycStatus === "rejected") {
      await recordAuditLog(ctx, {
        agentId: warden._id,
        actorUserId: user._id,
        eventType: "status_transition",
        fromStatus: "rejected",
        toStatus: "draft",
        reason: "Warden updated draft after rejection",
        createdAt: now,
      });
    }

    return {
      agentId: warden._id,
      kycStatus: patch.kycStatus,
      kycStep: patch.kycStep,
    };
  },
});

export const generateKycUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden", "student"]);

    await requireAgentDraftEditableRecord(ctx, user);

    return {
      uploadUrl: await ctx.storage.generateUploadUrl(),
      maxFileSizeBytes: MAX_KYC_UPLOAD_BYTES,
      allowedMimeTypes: ALLOWED_DOCUMENT_MIME_TYPES,
    };
  },
});

export const attachKycDocument = mutation({
  args: {
    documentType: kycDocumentTypeValidator,
    storageId: v.id("_storage"),
    fileName: v.string(),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden", "student"]);

    const warden = await requireAgentDraftEditableRecord(ctx, user);

    const metadata = await ctx.db.system.get("_storage", args.storageId);
    if (!metadata) {
      throw new Error("Uploaded file metadata not found");
    }

    if (metadata.size > MAX_KYC_UPLOAD_BYTES) {
      await ctx.storage.delete(args.storageId);
      throw new Error("Uploaded file exceeds 5MB limit");
    }

    assertDocumentMimeType(args.documentType, metadata.contentType);

    const existingDocument = await ctx.db
      .query("kyc_documents")
      .withIndex("by_agentId_and_documentType", (q) =>
        q.eq("agentId", warden._id).eq("documentType", args.documentType),
      )
      .unique();

    const now = Date.now();

    let documentId: Doc<"kyc_documents">["_id"];

    if (existingDocument) {
      if (existingDocument.storageId !== args.storageId) {
        await ctx.storage.delete(existingDocument.storageId);
      }

      await ctx.db.patch(existingDocument._id, {
        storageId: args.storageId,
        fileName: args.fileName,
        contentType: normalizeContentType(metadata.contentType),
        sizeBytes: metadata.size,
        updatedAt: now,
      });

      documentId = existingDocument._id;
    } else {
      documentId = await ctx.db.insert("kyc_documents", {
        agentId: warden._id,
        userId: user._id,
        documentType: args.documentType,
        storageId: args.storageId,
        fileName: args.fileName,
        contentType: normalizeContentType(metadata.contentType),
        sizeBytes: metadata.size,
        createdAt: now,
        updatedAt: now,
      });
    }

    if (args.documentType === "profile_photo") {
      await ctx.db.patch(warden._id, {
        profilePhotoStorageId: args.storageId,
        updatedAt: now,
      });
    }

    await recordAuditLog(ctx, {
      agentId: warden._id,
      actorUserId: user._id,
      eventType: "document_uploaded",
      documentType: args.documentType,
      createdAt: now,
    });

    return {
      documentId,
      documentType: args.documentType,
      sizeBytes: metadata.size,
      maxFileSizeBytes: MAX_KYC_UPLOAD_BYTES,
    };
  },
});

export const removeKycDocument = mutation({
  args: {
    documentType: kycDocumentTypeValidator,
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden", "student"]);

    const warden = await requireAgentDraftEditableRecord(ctx, user);

    const existingDocument = await ctx.db
      .query("kyc_documents")
      .withIndex("by_agentId_and_documentType", (q) =>
        q.eq("agentId", warden._id).eq("documentType", args.documentType),
      )
      .unique();

    if (!existingDocument) {
      throw new Error("Document not found");
    }

    await ctx.storage.delete(existingDocument.storageId);
    await ctx.db.delete(existingDocument._id);

    if (args.documentType === "profile_photo") {
      await ctx.db.patch(warden._id, {
        profilePhotoStorageId: undefined,
        updatedAt: Date.now(),
      });
    }

    await recordAuditLog(ctx, {
      agentId: warden._id,
      actorUserId: user._id,
      eventType: "document_removed",
      documentType: args.documentType,
    });

    return {
      removed: true,
      documentType: args.documentType,
    };
  },
});

export const submitMyAgentKyc = mutation({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden", "student"]);

    const warden = await ensureAgentRecord(ctx, user);

    if (warden.kycStatus === "submitted" || warden.kycStatus === "pending") {
      throw new Error("KYC submission is already in review.");
    }

    if (warden.kycStatus === "approved") {
      throw new Error("KYC is already approved.");
    }

    const documents = await ctx.db
      .query("kyc_documents")
      .withIndex("by_agentId_and_createdAt", (q) => q.eq("agentId", warden._id))
      .take(12);

    validateSubmitReadiness(warden, documents);

    const updated = await transitionKycStatus(ctx, {
      warden,
      actorUser: user,
      nextStatus: "submitted",
    });

    return {
      agentId: updated._id,
      kycStatus: updated.kycStatus,
      submittedAt: updated.submittedAt ?? null,
    };
  },
});

async function requireAdminUser(ctx: ConvexCtx) {
  const user = await requireCurrentUserDoc(ctx);
  ensureRole(user.role, ["admin"]);
  return user;
}

export const listAdminKycQueue = query({
  args: {
    statusFilter: v.optional(adminQueueStatusFilterValidator),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    await requireAdminUser(ctx);

    const boundedLimit = Math.min(Math.max(args.limit ?? 40, 1), 80);
    const statusFilter = args.statusFilter ?? "all";

    const wardens =
      statusFilter === "all"
        ? await ctx.db.query("wardens").order("desc").take(boundedLimit)
        : await ctx.db
          .query("wardens")
          .withIndex("by_kycStatus_and_updatedAt", (q) => q.eq("kycStatus", statusFilter))
          .order("desc")
          .take(boundedLimit);

    return await Promise.all(
      wardens.map(async (warden) => {
        const user = await ctx.db.get(warden.userId);
        const documents = await ctx.db
          .query("kyc_documents")
          .withIndex("by_agentId_and_createdAt", (q) => q.eq("agentId", warden._id))
          .take(12);

        const applicantRole = warden.agencyName ? "warden" : "student";
        const uploadedTypes = new Set(documents.map((doc) => doc.documentType));
        const requiredDocTypes = applicantRole === "warden"
          ? ["pan_card", "profile_photo", "agency_logo"]
          : ["pan_card", "profile_photo"];
        const requiredDocsComplete = requiredDocTypes.every((type) =>
          uploadedTypes.has(type as KycDocumentType),
        );

        return {
          agentId: warden._id,
          userId: warden.userId,
          fullName: warden.fullName ?? user?.fullName ?? "Unnamed applicant",
          email: warden.email ?? user?.email ?? "",
          applicantRole,
          agencyName: warden.agencyName ?? "",
          kycStatus: warden.kycStatus,
          submittedAt: warden.submittedAt ?? null,
          updatedAt: warden.updatedAt,
          reviewReason: warden.reviewReason ?? null,
          documentCount: documents.length,
          requiredDocsComplete,
        };
      }),
    );
  },
});

export const getAdminAgentKycDetails = query({
  args: {
    agentId: v.id("wardens"),
  },
  handler: async (ctx, args) => {
    await requireAdminUser(ctx);

    const warden = await ctx.db.get(args.agentId);
    if (!warden) {
      throw new Error("Warden KYC record not found");
    }

    const user = await ctx.db.get(warden.userId);

    const documents = await ctx.db
      .query("kyc_documents")
      .withIndex("by_agentId_and_createdAt", (q) => q.eq("agentId", warden._id))
      .order("desc")
      .take(20);

    const documentsWithUrls = await Promise.all(
      documents.map(async (document) => ({
        ...document,
        url: await ctx.storage.getUrl(document.storageId),
      })),
    );

    const auditLogs = await ctx.db
      .query("kyc_audit_logs")
      .withIndex("by_agentId_and_createdAt", (q) => q.eq("agentId", warden._id))
      .order("desc")
      .take(30);

    const logsWithActors = await Promise.all(
      auditLogs.map(async (log) => {
        const actor = await ctx.db.get(log.actorUserId);
        return {
          ...log,
          actorEmail: actor?.email ?? "",
          actorName: actor?.fullName ?? null,
        };
      }),
    );

    return {
      warden,
      user,
      documents: documentsWithUrls,
      auditLogs: logsWithActors,
    };
  },
});

export const adminSetKycPending = mutation({
  args: {
    agentId: v.id("wardens"),
  },
  handler: async (ctx, args) => {
    const adminUser = await requireAdminUser(ctx);

    const warden = await ctx.db.get(args.agentId);
    if (!warden) {
      throw new Error("Warden KYC record not found");
    }

    const updated = await transitionKycStatus(ctx, {
      warden,
      actorUser: adminUser,
      nextStatus: "pending",
    });

    return {
      agentId: updated._id,
      kycStatus: updated.kycStatus,
    };
  },
});

export const adminReviewKyc = mutation({
  args: {
    agentId: v.id("wardens"),
    decision: reviewDecisionValidator,
    reason: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const adminUser = await requireAdminUser(ctx);

    if (args.decision === "rejected" && !toOptional(args.reason)) {
      throw new Error("Rejection reason is required");
    }

    const warden = await ctx.db.get(args.agentId);
    if (!warden) {
      throw new Error("Warden KYC record not found");
    }

    const updated = await transitionKycStatus(ctx, {
      warden,
      actorUser: adminUser,
      nextStatus: args.decision,
      reason: args.reason,
    });

    return {
      agentId: updated._id,
      kycStatus: updated.kycStatus,
      reviewReason: updated.reviewReason ?? null,
    };
  },
});
