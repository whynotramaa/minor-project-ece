import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { v } from "convex/values";

const travellerGenderValidator = v.union(
  v.literal("male"),
  v.literal("female"),
  v.literal("non-binary"),
  v.literal("prefer-not-to-say"),
);

const travellerIdProofTypeValidator = v.union(
  v.literal("aadhar"),
  v.literal("passport"),
  v.literal("pan"),
);

const travellerDietaryPreferenceValidator = v.union(
  v.literal("veg"),
  v.literal("non-veg"),
  v.literal("jain"),
  v.literal("vegan"),
);

const travellerBudgetRangeValidator = v.union(
  v.literal("budget"),
  v.literal("mid-range"),
  v.literal("premium"),
);

const travellerTravelStyleValidator = v.union(
  v.literal("luxury"),
  v.literal("backpacking"),
  v.literal("family"),
  v.literal("adventure"),
  v.literal("couple"),
);

const travellerAccommodationPreferenceValidator = v.union(
  v.literal("hotel"),
  v.literal("hostel"),
  v.literal("resort"),
  v.literal("homestay"),
);

const travellerFlightPreferenceValidator = v.union(
  v.literal("economy"),
  v.literal("business"),
);

const agentBusinessTypeValidator = v.union(
  v.literal("individual"),
  v.literal("company"),
  v.literal("partnership"),
);

const agentSpecializationValidator = v.union(
  v.literal("domestic"),
  v.literal("international"),
  v.literal("honeymoon"),
  v.literal("adventure"),
  v.literal("luxury"),
);

const agentPricingStrategyValidator = v.union(
  v.literal("fixed"),
  v.literal("dynamic"),
);

const agentPreKycStatusValidator = v.union(
  v.literal("draft"),
  v.literal("ready_for_kyc"),
);

async function requireCurrentUserDoc(ctx: QueryCtx | MutationCtx) {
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

function ensureRole(
  role: "student" | "warden" | "staffs" | "admin",
  allowed: ReadonlyArray<"student" | "warden" | "staffs" | "admin">,
) {
  if (!allowed.includes(role)) {
    throw new Error("Forbidden");
  }
}

function splitCsv(input: string | undefined): string[] | undefined {
  if (!input) {
    return undefined;
  }

  const values = input
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  if (values.length === 0) {
    return undefined;
  }

  return values;
}

function ensureAgentCompletionRequirements(input: {
  fullName?: string;
  agencyName?: string;
  businessDescription?: string;
}) {
  const requiredMissing: string[] = [];

  if (!input.fullName) requiredMissing.push("fullName");
  if (!input.agencyName) requiredMissing.push("hostelName");
  if (!input.businessDescription) requiredMissing.push("departmentName");

  if (requiredMissing.length > 0) {
    throw new Error(`Missing required onboarding fields: ${requiredMissing.join(", ")}`);
  }
}

async function ensureDraftKycRecordForStudent(
  ctx: MutationCtx,
  args: {
    userId: Id<"users">;
    fullName?: string;
    phone?: string;
    email: string;
    dateOfBirth?: string;
    idProofType?: "aadhar" | "passport" | "pan";
    idProofNumber?: string;
  },
) {
  const existing = await ctx.db
    .query("wardens")
    .withIndex("by_userId", (q) => q.eq("userId", args.userId))
    .unique();

  if (existing) {
    return existing;
  }

  const now = Date.now();
  const panNumber = args.idProofType === "pan" ? args.idProofNumber : undefined;

  const wardenId = await ctx.db.insert("wardens", {
    userId: args.userId,
    fullName: args.fullName,
    dateOfBirth: args.dateOfBirth,
    phoneNumber: args.phone,
    email: args.email,
    panNumber,
    termsAccepted: false,
    kycStep: 1,
    kycStatus: "draft",
    createdAt: now,
    updatedAt: now,
  });

  return await ctx.db.get(wardenId);
}

async function ensureDraftKycRecordForWarden(
  ctx: MutationCtx,
  args: {
    userId: Id<"users">;
    fullName?: string;
    dateOfBirth?: string;
    phoneNumber?: string;
    email: string;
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
  },
) {
  const existing = await ctx.db
    .query("wardens")
    .withIndex("by_userId", (q) => q.eq("userId", args.userId))
    .unique();

  if (existing) {
    return existing;
  }

  const now = Date.now();
  const wardenId = await ctx.db.insert("wardens", {
    userId: args.userId,
    fullName: args.fullName,
    dateOfBirth: args.dateOfBirth,
    phoneNumber: args.phoneNumber,
    email: args.email,
    agencyName: args.agencyName,
    businessType: args.businessType,
    yearsInBusiness: args.yearsInBusiness,
    businessDescription: args.businessDescription,
    officeAddress: args.officeAddress,
    panNumber: args.panNumber,
    gstNumber: args.gstNumber,
    businessRegistrationNumber: args.businessRegistrationNumber,
    accountHolderName: args.accountHolderName,
    bankAccountNumber: args.bankAccountNumber,
    ifscCode: args.ifscCode,
    bankName: args.bankName,
    upiId: args.upiId,
    termsAccepted: false,
    kycStep: 1,
    kycStatus: "draft",
    createdAt: now,
    updatedAt: now,
  });

  return await ctx.db.get(wardenId);
}

export const getMyOnboardingStatus = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUserDoc(ctx);

    if (user.role === "student") {
      const profile = await ctx.db
        .query("traveller_profiles")
        .withIndex("by_userId", (q) => q.eq("userId", user._id))
        .unique();

      const completed = profile?.onboardingCompleted ?? false;

      return {
        role: user.role,
        onboardingCompleted: completed,
        onboardingPath: "/onboarding",
      };
    }

    if (user.role === "warden") {
      const profile = await ctx.db
        .query("agent_profiles")
        .withIndex("by_userId", (q) => q.eq("userId", user._id))
        .unique();

      const completed = profile?.onboardingCompleted ?? false;

      return {
        role: user.role,
        onboardingCompleted: completed,
        onboardingPath: "/warden/onboarding",
      };
    }

    if (user.role === "staffs") {
      return {
        role: user.role,
        onboardingCompleted: true,
        onboardingPath: "/staffs",
      };
    }

    return {
      role: user.role,
      onboardingCompleted: true,
      onboardingPath: null,
    };
  },
});

export const getTravellerProfile = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["student"]);

    return await ctx.db
      .query("traveller_profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();
  },
});

export const saveTravellerProfile = mutation({
  args: {
    dateOfBirth: v.optional(v.string()),
    gender: v.optional(travellerGenderValidator),
    nationality: v.optional(v.string()),
    idProofType: v.optional(travellerIdProofTypeValidator),
    idProofNumber: v.optional(v.string()),
    dietaryPreference: v.optional(travellerDietaryPreferenceValidator),
    preferredCuisinesCsv: v.optional(v.string()),
    budgetRange: v.optional(travellerBudgetRangeValidator),
    travelStyles: v.optional(v.array(travellerTravelStyleValidator)),
    accommodationPreference: v.optional(travellerAccommodationPreferenceValidator),
    flightPreference: v.optional(travellerFlightPreferenceValidator),
    medicalConditions: v.optional(v.string()),
    emergencyContactName: v.optional(v.string()),
    emergencyContactPhone: v.optional(v.string()),
    emergencyContactRelation: v.optional(v.string()),
    onboardingCompleted: v.boolean(),
    onboardingStep: v.number(),
    skippedSteps: v.array(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["student"]);

    const now = Date.now();
    const existing = await ctx.db
      .query("traveller_profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    const preferredCuisines = splitCsv(args.preferredCuisinesCsv);

    if (existing) {
      const completedJustNow = args.onboardingCompleted && !existing.onboardingCompleted;

      await ctx.db.patch(existing._id, {
        dateOfBirth: args.dateOfBirth,
        gender: args.gender,
        nationality: args.nationality,
        idProofType: args.idProofType,
        idProofNumber: args.idProofNumber,
        dietaryPreference: args.dietaryPreference,
        preferredCuisines,
        budgetRange: args.budgetRange,
        travelStyles: args.travelStyles,
        accommodationPreference: args.accommodationPreference,
        flightPreference: args.flightPreference,
        medicalConditions: args.medicalConditions,
        emergencyContactName: args.emergencyContactName,
        emergencyContactPhone: args.emergencyContactPhone,
        emergencyContactRelation: args.emergencyContactRelation,
        onboardingCompleted: args.onboardingCompleted,
        onboardingStep: args.onboardingStep,
        skippedSteps: args.skippedSteps,
        updatedAt: now,
      });

      if (completedJustNow) {
        await ctx.db.insert("profile_notifications", {
          userId: user._id,
          type: "onboarding",
          title: "Student onboarding complete",
          message: "Your student profile has been saved. You can edit it anytime from profile settings.",
          read: false,
          createdAt: now,
        });
      }

      if (args.onboardingCompleted) {
        await ensureDraftKycRecordForStudent(ctx, {
          userId: user._id,
          fullName: user.fullName,
          phone: user.phone,
          email: user.email,
          dateOfBirth: args.dateOfBirth,
          idProofType: args.idProofType,
          idProofNumber: args.idProofNumber,
        });
      }

      return {
        profileId: existing._id,
        onboardingCompleted: args.onboardingCompleted,
      };
    }

    const profileId = await ctx.db.insert("traveller_profiles", {
      userId: user._id,
      dateOfBirth: args.dateOfBirth,
      gender: args.gender,
      nationality: args.nationality,
      idProofType: args.idProofType,
      idProofNumber: args.idProofNumber,
      dietaryPreference: args.dietaryPreference,
      preferredCuisines,
      budgetRange: args.budgetRange,
      travelStyles: args.travelStyles,
      accommodationPreference: args.accommodationPreference,
      flightPreference: args.flightPreference,
      medicalConditions: args.medicalConditions,
      emergencyContactName: args.emergencyContactName,
      emergencyContactPhone: args.emergencyContactPhone,
      emergencyContactRelation: args.emergencyContactRelation,
      onboardingCompleted: args.onboardingCompleted,
      onboardingStep: args.onboardingStep,
      skippedSteps: args.skippedSteps,
      createdAt: now,
      updatedAt: now,
    });

    if (args.onboardingCompleted) {
      await ctx.db.insert("profile_notifications", {
        userId: user._id,
        type: "onboarding",
        title: "Student onboarding complete",
        message: "Your student profile has been saved. You can edit it anytime from profile settings.",
        read: false,
        createdAt: now,
      });

      await ensureDraftKycRecordForStudent(ctx, {
        userId: user._id,
        fullName: user.fullName,
        phone: user.phone,
        email: user.email,
        dateOfBirth: args.dateOfBirth,
        idProofType: args.idProofType,
        idProofNumber: args.idProofNumber,
      });
    }

    return {
      profileId,
      onboardingCompleted: args.onboardingCompleted,
    };
  },
});

export const getAgentProfile = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden"]);

    return await ctx.db
      .query("agent_profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();
  },
});

export const saveAgentProfile = mutation({
  args: {
    fullName: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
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
    displayName: v.optional(v.string()),
    bio: v.optional(v.string()),
    specializations: v.optional(v.array(agentSpecializationValidator)),
    languagesSpokenCsv: v.optional(v.string()),
    supportedDestinationsCsv: v.optional(v.string()),
    packageTypesOfferedCsv: v.optional(v.string()),
    pricingStrategy: v.optional(agentPricingStrategyValidator),
    cancellationPolicy: v.optional(v.string()),
    refundRules: v.optional(v.string()),
    preKycStatus: agentPreKycStatusValidator,
    onboardingCompleted: v.boolean(),
    onboardingStep: v.number(),
    skippedSteps: v.array(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    ensureRole(user.role, ["warden"]);

    if (args.onboardingCompleted) {
      ensureAgentCompletionRequirements(args);
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("agent_profiles")
      .withIndex("by_userId", (q) => q.eq("userId", user._id))
      .unique();

    const languagesSpoken = splitCsv(args.languagesSpokenCsv);
    const supportedDestinations = splitCsv(args.supportedDestinationsCsv);
    const packageTypesOffered = splitCsv(args.packageTypesOfferedCsv);

    if (existing) {
      const completedJustNow = args.onboardingCompleted && !existing.onboardingCompleted;

      await ctx.db.patch(existing._id, {
        fullName: args.fullName,
        dateOfBirth: args.dateOfBirth,
        phoneNumber: args.phoneNumber,
        agencyName: args.agencyName,
        businessType: args.businessType,
        yearsInBusiness: args.yearsInBusiness,
        businessDescription: args.businessDescription,
        officeAddress: args.officeAddress,
        panNumber: args.panNumber,
        gstNumber: args.gstNumber,
        businessRegistrationNumber: args.businessRegistrationNumber,
        accountHolderName: args.accountHolderName,
        bankAccountNumber: args.bankAccountNumber,
        ifscCode: args.ifscCode,
        bankName: args.bankName,
        upiId: args.upiId,
        displayName: args.displayName,
        bio: args.bio,
        specializations: args.specializations,
        languagesSpoken,
        supportedDestinations,
        packageTypesOffered,
        pricingStrategy: args.pricingStrategy,
        cancellationPolicy: args.cancellationPolicy,
        refundRules: args.refundRules,
        preKycStatus: args.preKycStatus,
        onboardingCompleted: args.onboardingCompleted,
        onboardingStep: args.onboardingStep,
        skippedSteps: args.skippedSteps,
        updatedAt: now,
      });

      if (completedJustNow) {
        await ctx.db.insert("profile_notifications", {
          userId: user._id,
          type: "onboarding",
          title: "Warden onboarding complete",
          message: "Your warden profile is ready. Continue to KYC verification in the next phase.",
          read: false,
          createdAt: now,
        });
      }

      if (args.onboardingCompleted) {
        await ensureDraftKycRecordForWarden(ctx, {
          userId: user._id,
          fullName: args.fullName,
          dateOfBirth: args.dateOfBirth,
          phoneNumber: args.phoneNumber,
          email: user.email,
          agencyName: args.agencyName,
          businessType: args.businessType,
          yearsInBusiness: args.yearsInBusiness,
          businessDescription: args.businessDescription,
          officeAddress: args.officeAddress,
          panNumber: args.panNumber,
          gstNumber: args.gstNumber,
          businessRegistrationNumber: args.businessRegistrationNumber,
          accountHolderName: args.accountHolderName,
          bankAccountNumber: args.bankAccountNumber,
          ifscCode: args.ifscCode,
          bankName: args.bankName,
          upiId: args.upiId,
        });
      }

      return {
        profileId: existing._id,
        onboardingCompleted: args.onboardingCompleted,
        preKycStatus: args.preKycStatus,
      };
    }

    const profileId = await ctx.db.insert("agent_profiles", {
      userId: user._id,
      fullName: args.fullName,
      dateOfBirth: args.dateOfBirth,
      phoneNumber: args.phoneNumber,
      agencyName: args.agencyName,
      businessType: args.businessType,
      yearsInBusiness: args.yearsInBusiness,
      businessDescription: args.businessDescription,
      officeAddress: args.officeAddress,
      panNumber: args.panNumber,
      gstNumber: args.gstNumber,
      businessRegistrationNumber: args.businessRegistrationNumber,
      accountHolderName: args.accountHolderName,
      bankAccountNumber: args.bankAccountNumber,
      ifscCode: args.ifscCode,
      bankName: args.bankName,
      upiId: args.upiId,
      displayName: args.displayName,
      bio: args.bio,
      specializations: args.specializations,
      languagesSpoken,
      supportedDestinations,
      packageTypesOffered,
      pricingStrategy: args.pricingStrategy,
      cancellationPolicy: args.cancellationPolicy,
      refundRules: args.refundRules,
      preKycStatus: args.preKycStatus,
      onboardingCompleted: args.onboardingCompleted,
      onboardingStep: args.onboardingStep,
      skippedSteps: args.skippedSteps,
      createdAt: now,
      updatedAt: now,
    });

    if (args.onboardingCompleted) {
      await ctx.db.insert("profile_notifications", {
        userId: user._id,
        type: "onboarding",
        title: "Warden onboarding complete",
        message: "Your warden profile is ready. Continue to KYC verification in the next phase.",
        read: false,
        createdAt: now,
      });

      await ensureDraftKycRecordForWarden(ctx, {
        userId: user._id,
        fullName: args.fullName,
        dateOfBirth: args.dateOfBirth,
        phoneNumber: args.phoneNumber,
        email: user.email,
        agencyName: args.agencyName,
        businessType: args.businessType,
        yearsInBusiness: args.yearsInBusiness,
        businessDescription: args.businessDescription,
        officeAddress: args.officeAddress,
        panNumber: args.panNumber,
        gstNumber: args.gstNumber,
        businessRegistrationNumber: args.businessRegistrationNumber,
        accountHolderName: args.accountHolderName,
        bankAccountNumber: args.bankAccountNumber,
        ifscCode: args.ifscCode,
        bankName: args.bankName,
        upiId: args.upiId,
      });
    }

    return {
      profileId,
      onboardingCompleted: args.onboardingCompleted,
      preKycStatus: args.preKycStatus,
    };
  },
});

export const listMyNotifications = query({
  args: {
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    const boundedLimit = Math.min(Math.max(args.limit ?? 5, 1), 20);

    return await ctx.db
      .query("profile_notifications")
      .withIndex("by_userId_and_createdAt", (q) => q.eq("userId", user._id))
      .order("desc")
      .take(boundedLimit);
  },
});

export const markNotificationRead = mutation({
  args: {
    notificationId: v.id("profile_notifications"),
  },
  handler: async (ctx, args) => {
    const user = await requireCurrentUserDoc(ctx);
    const notification = await ctx.db.get(args.notificationId);

    if (!notification || notification.userId !== user._id) {
      throw new Error("Notification not found");
    }

    await ctx.db.patch(args.notificationId, {
      read: true,
    });

    return {
      notificationId: args.notificationId,
      read: true,
    };
  },
});
