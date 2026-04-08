import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { roleValidator } from "./roles";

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

const notificationTypeValidator = v.union(
  v.literal("onboarding"),
);

const agentKycStatusValidator = v.union(
  v.literal("draft"),
  v.literal("submitted"),
  v.literal("pending"),
  v.literal("approved"),
  v.literal("rejected"),
);

const kycDocumentTypeValidator = v.union(
  v.literal("pan_card"),
  v.literal("profile_photo"),
  v.literal("agency_logo"),
  v.literal("business_proof"),
);

const kycAuditEventTypeValidator = v.union(
  v.literal("status_transition"),
  v.literal("document_uploaded"),
  v.literal("document_removed"),
  v.literal("submitted"),
  v.literal("approved"),
  v.literal("rejected"),
);

export default defineSchema({
  users: defineTable({
    authUserId: v.string(),
    email: v.string(),
    role: roleValidator,
    fullName: v.optional(v.string()),
    phone: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_authUserId", ["authUserId"])
    .index("by_email", ["email"])
    .index("by_role_and_createdAt", ["role", "createdAt"]),

  traveller_profiles: defineTable({
    userId: v.id("users"),
    dateOfBirth: v.optional(v.string()),
    gender: v.optional(travellerGenderValidator),
    nationality: v.optional(v.string()),
    idProofType: v.optional(travellerIdProofTypeValidator),
    idProofNumber: v.optional(v.string()),
    dietaryPreference: v.optional(travellerDietaryPreferenceValidator),
    preferredCuisines: v.optional(v.array(v.string())),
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
    createdAt: v.number(),
    updatedAt: v.number(),
  }).index("by_userId", ["userId"]),

  agent_profiles: defineTable({
    userId: v.id("users"),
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
    languagesSpoken: v.optional(v.array(v.string())),
    supportedDestinations: v.optional(v.array(v.string())),
    packageTypesOffered: v.optional(v.array(v.string())),
    pricingStrategy: v.optional(agentPricingStrategyValidator),
    cancellationPolicy: v.optional(v.string()),
    refundRules: v.optional(v.string()),
    preKycStatus: agentPreKycStatusValidator,
    onboardingCompleted: v.boolean(),
    onboardingStep: v.number(),
    skippedSteps: v.array(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_preKycStatus_and_updatedAt", ["preKycStatus", "updatedAt"]),

  wardens: defineTable({
    userId: v.id("users"),
    fullName: v.optional(v.string()),
    dateOfBirth: v.optional(v.string()),
    phoneNumber: v.optional(v.string()),
    email: v.optional(v.string()),
    profilePhotoStorageId: v.optional(v.id("_storage")),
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
    kycStatus: agentKycStatusValidator,
    reviewReason: v.optional(v.string()),
    reviewedAt: v.optional(v.number()),
    reviewedByUserId: v.optional(v.id("users")),
    submittedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_userId", ["userId"])
    .index("by_kycStatus_and_updatedAt", ["kycStatus", "updatedAt"])
    .index("by_kycStatus_and_submittedAt", ["kycStatus", "submittedAt"]),

  kyc_documents: defineTable({
    agentId: v.id("wardens"),
    userId: v.id("users"),
    documentType: kycDocumentTypeValidator,
    storageId: v.id("_storage"),
    fileName: v.string(),
    contentType: v.optional(v.string()),
    sizeBytes: v.number(),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_agentId_and_documentType", ["agentId", "documentType"])
    .index("by_agentId_and_createdAt", ["agentId", "createdAt"])
    .index("by_userId_and_createdAt", ["userId", "createdAt"]),

  kyc_audit_logs: defineTable({
    agentId: v.id("wardens"),
    actorUserId: v.id("users"),
    eventType: kycAuditEventTypeValidator,
    fromStatus: v.optional(agentKycStatusValidator),
    toStatus: v.optional(agentKycStatusValidator),
    documentType: v.optional(kycDocumentTypeValidator),
    reason: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_agentId_and_createdAt", ["agentId", "createdAt"])
    .index("by_actorUserId_and_createdAt", ["actorUserId", "createdAt"]),

  profile_notifications: defineTable({
    userId: v.id("users"),
    type: notificationTypeValidator,
    title: v.string(),
    message: v.string(),
    read: v.boolean(),
    createdAt: v.number(),
  })
    .index("by_userId_and_createdAt", ["userId", "createdAt"])
    .index("by_userId_and_read_and_createdAt", ["userId", "read", "createdAt"]),
});
