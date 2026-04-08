export type TravellerProfileFormData = {
  dateOfBirth: string;
  gender: "" | "male" | "female" | "non-binary" | "prefer-not-to-say";
  nationality: string;
  idProofType: "" | "aadhar" | "passport" | "pan";
  idProofNumber: string;
  roomPreference: "" | "single" | "double" | "triple" | "dormitory";
  departmentDetails: string;
  accommodationPreference: "" | "hotel" | "hostel" | "resort" | "homestay";
  flightPreference: "" | "economy" | "business";
  medicalConditions: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  emergencyContactRelation: string;
};

export type AgentProfileFormData = {
  fullName: string;
  dateOfBirth: string;
  phoneNumber: string;
  agencyName: string;
  businessType: "" | "individual" | "company" | "partnership";
  yearsInBusiness: string;
  businessDescription: string;
  officeAddress: string;
  panNumber: string;
  gstNumber: string;
  businessRegistrationNumber: string;
  accountHolderName: string;
  bankAccountNumber: string;
  ifscCode: string;
  bankName: string;
  upiId: string;
  displayName: string;
  bio: string;
  specializations: Array<"domestic" | "international" | "honeymoon" | "adventure" | "luxury">;
  languagesSpokenCsv: string;
  supportedDestinationsCsv: string;
  packageTypesOfferedCsv: string;
  pricingStrategy: "" | "fixed" | "dynamic";
  cancellationPolicy: string;
  refundRules: string;
};

export function parseCsv(input: string): string[] {
  return input
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

export function validateTravellerProfileData(input: TravellerProfileFormData): string | null {
  if (input.idProofNumber && !input.idProofType) {
    return "Choose an ID proof type when an ID number is provided.";
  }

  const emergencyFields = [
    input.emergencyContactName,
    input.emergencyContactPhone,
    input.emergencyContactRelation,
  ].map((value) => value.trim());
  const someEmergencyFilled = emergencyFields.some((value) => value.length > 0);
  const allEmergencyFilled = emergencyFields.every((value) => value.length > 0);

  if (someEmergencyFilled && !allEmergencyFilled) {
    return "Emergency contact requires name, phone number, and relation together.";
  }

  return null;
}

export function validateAgentOnboardingCompletion(input: AgentProfileFormData): string | null {
  const requiredTextFields: Array<[string, string]> = [
    [input.fullName, "Full name"],
    [input.dateOfBirth, "Date of birth"],
    [input.phoneNumber, "Phone number"],
    [input.agencyName, "Agency name"],
    [input.businessDescription, "Business description"],
    [input.officeAddress, "Office address"],
    [input.panNumber, "PAN number"],
    [input.accountHolderName, "Account holder name"],
    [input.bankAccountNumber, "Bank account number"],
    [input.ifscCode, "IFSC code"],
    [input.bankName, "Bank name"],
    [input.displayName, "Display name"],
    [input.bio, "Bio"],
  ];

  const missing = requiredTextFields
    .filter(([value]) => value.trim().length === 0)
    .map(([, label]) => label);

  if (!input.businessType) {
    missing.push("Business type");
  }

  const yearsInBusiness = Number(input.yearsInBusiness);
  if (!Number.isFinite(yearsInBusiness) || yearsInBusiness < 0) {
    missing.push("Years in business");
  }

  if (input.specializations.length === 0) {
    missing.push("Specializations");
  }

  if (parseCsv(input.languagesSpokenCsv).length === 0) {
    missing.push("Languages spoken");
  }

  if (parseCsv(input.supportedDestinationsCsv).length === 0) {
    missing.push("Supported destinations");
  }

  if (parseCsv(input.packageTypesOfferedCsv).length === 0) {
    missing.push("Package types offered");
  }

  if (missing.length > 0) {
    return `Please complete: ${missing.join(", ")}.`;
  }

  return null;
}
