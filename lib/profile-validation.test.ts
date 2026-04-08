import { describe, expect, it } from "vitest";
import {
  parseCsv,
  validateAgentOnboardingCompletion,
  validateTravellerProfileData,
  type AgentProfileFormData,
  type TravellerProfileFormData,
} from "./profile-validation";

function createTravellerFixture(): TravellerProfileFormData {
  return {
    dateOfBirth: "",
    gender: "",
    nationality: "",
    idProofType: "",
    idProofNumber: "",
    roomPreference: "",
    departmentDetails: "",
    accommodationPreference: "",
    flightPreference: "",
    medicalConditions: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    emergencyContactRelation: "",
  };
}

function createAgentFixture(): AgentProfileFormData {
  return {
    fullName: "Aarav Mehta",
    dateOfBirth: "1990-01-01",
    phoneNumber: "+91-9876543210",
    agencyName: "Aarav Journeys",
    businessType: "individual",
    yearsInBusiness: "5",
    businessDescription: "Luxury and adventure itineraries",
    officeAddress: "MG Road, Bengaluru",
    panNumber: "ABCDE1234F",
    gstNumber: "",
    businessRegistrationNumber: "",
    accountHolderName: "Aarav Mehta",
    bankAccountNumber: "123456789",
    ifscCode: "HDFC0001234",
    bankName: "HDFC",
    upiId: "aarav@upi",
    displayName: "Aarav Travel Curator",
    bio: "Custom itineraries across India and SEA.",
    specializations: ["domestic"],
    languagesSpokenCsv: "English, Hindi",
    supportedDestinationsCsv: "Goa, Kerala",
    packageTypesOfferedCsv: "Honeymoon, Family",
    pricingStrategy: "fixed",
    cancellationPolicy: "Free cancellation till 15 days",
    refundRules: "Refund in 7 business days",
  };
}

describe("profile validation", () => {
  it("parses csv safely", () => {
    expect(parseCsv(" Goa,  Kerala ,, Rajasthan ")).toEqual(["Goa", "Kerala", "Rajasthan"]);
  });

  it("validates student emergency details consistency", () => {
    const payload = createTravellerFixture();
    payload.emergencyContactName = "Sana";

    expect(validateTravellerProfileData(payload)).toContain("Emergency contact");

    payload.emergencyContactPhone = "9999999999";
    payload.emergencyContactRelation = "Sister";

    expect(validateTravellerProfileData(payload)).toBeNull();
  });

  it("requires id proof type when id number exists", () => {
    const payload = createTravellerFixture();
    payload.idProofNumber = "ABCDE1234F";

    expect(validateTravellerProfileData(payload)).toContain("ID proof type");
  });

  it("detects missing required warden onboarding fields", () => {
    const payload = createAgentFixture();
    payload.fullName = "";
    payload.supportedDestinationsCsv = "";

    const error = validateAgentOnboardingCompletion(payload);

    expect(error).toContain("Full name");
    expect(error).toContain("Supported destinations");
  });

  it("passes fully completed warden onboarding", () => {
    const payload = createAgentFixture();
    expect(validateAgentOnboardingCompletion(payload)).toBeNull();
  });
});
