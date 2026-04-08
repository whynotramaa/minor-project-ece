"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  type TravellerProfileFormData,
  validateTravellerProfileData,
} from "@/lib/profile-validation";

type StoredRoomPreference = "" | "veg" | "non-veg" | "jain" | "vegan";

function mapStoredRoomPreference(value: string | undefined): TravellerProfileFormData["roomPreference"] {
  if (value === "veg") return "single";
  if (value === "non-veg") return "double";
  if (value === "jain") return "triple";
  if (value === "vegan") return "dormitory";
  return "";
}

function toStoredRoomPreference(value: TravellerProfileFormData["roomPreference"]): StoredRoomPreference {
  if (value === "single") return "veg";
  if (value === "double") return "non-veg";
  if (value === "triple") return "jain";
  if (value === "dormitory") return "vegan";
  return "";
}

function createDefaultFormData(): TravellerProfileFormData {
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

function toOptional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function TravellerProfileForm() {
  const profile = useQuery(api.profiles.getTravellerProfile);
  const saveTravellerProfile = useMutation(api.profiles.saveTravellerProfile);

  const [form, setForm] = useState<TravellerProfileFormData>(() => createDefaultFormData());
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (profile === undefined || hydrated) {
      return;
    }

    if (profile) {
      setForm({
        dateOfBirth: profile.dateOfBirth ?? "",
        gender: profile.gender ?? "",
        nationality: profile.nationality ?? "",
        idProofType: profile.idProofType ?? "",
        idProofNumber: profile.idProofNumber ?? "",
        roomPreference: mapStoredRoomPreference(profile.dietaryPreference),
        departmentDetails: profile.preferredCuisines?.join(", ") ?? "",
        accommodationPreference: profile.accommodationPreference ?? "",
        flightPreference: profile.flightPreference ?? "",
        medicalConditions: profile.medicalConditions ?? "",
        emergencyContactName: profile.emergencyContactName ?? "",
        emergencyContactPhone: profile.emergencyContactPhone ?? "",
        emergencyContactRelation: profile.emergencyContactRelation ?? "",
      });
    }

    setHydrated(true);
  }, [hydrated, profile]);

  const save = async () => {
    const validationError = validateTravellerProfileData(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      await saveTravellerProfile({
        dateOfBirth: toOptional(form.dateOfBirth),
        gender: form.gender || undefined,
        nationality: toOptional(form.nationality),
        idProofType: form.idProofType || undefined,
        idProofNumber: toOptional(form.idProofNumber),
        dietaryPreference: toStoredRoomPreference(form.roomPreference) || undefined,
        preferredCuisinesCsv: toOptional(form.departmentDetails),
        budgetRange: undefined,
        travelStyles: undefined,
        accommodationPreference: form.accommodationPreference || undefined,
        flightPreference: form.flightPreference || undefined,
        medicalConditions: toOptional(form.medicalConditions),
        emergencyContactName: toOptional(form.emergencyContactName),
        emergencyContactPhone: toOptional(form.emergencyContactPhone),
        emergencyContactRelation: toOptional(form.emergencyContactRelation),
        onboardingCompleted: profile?.onboardingCompleted ?? true,
        onboardingStep: profile?.onboardingStep ?? 3,
        skippedSteps: profile?.skippedSteps ?? [],
      });

      setSuccess("Profile saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  if (!hydrated && profile === undefined) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[#f9f3e8] px-6 py-8 text-sm text-[#6c5a3f]">
          Loading profile...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-6 sm:px-8 sm:py-7 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-serif text-3xl text-[#2a2218]">Student profile</p>
            <p className="mt-2 text-sm text-[#65523a]">Update your preferences and safety details.</p>
          </div>
          <Link
            href="/dashboard"
            className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Back to dashboard
          </Link>
        </header>

        <section className="mt-6 grid gap-4 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-4 sm:grid-cols-2 sm:p-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Date of birth</span>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(event) => setForm((current) => ({ ...current, dateOfBirth: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Nationality</span>
            <input
              type="text"
              value={form.nationality}
              onChange={(event) => setForm((current) => ({ ...current, nationality: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Gender</span>
            <select
              value={form.gender}
              onChange={(event) =>
                setForm((current) => ({ ...current, gender: event.target.value as TravellerProfileFormData["gender"] }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="non-binary">Non-binary</option>
              <option value="prefer-not-to-say">Prefer not to say</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">ID proof type</span>
            <select
              value={form.idProofType}
              onChange={(event) =>
                setForm((current) => ({ ...current, idProofType: event.target.value as TravellerProfileFormData["idProofType"] }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Not added yet</option>
              <option value="aadhar">Aadhar</option>
              <option value="passport">Passport</option>
              <option value="pan">PAN</option>
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">ID number</span>
            <input
              type="text"
              value={form.idProofNumber}
              onChange={(event) => setForm((current) => ({ ...current, idProofNumber: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Room preference</span>
            <select
              value={form.roomPreference}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  roomPreference: event.target.value as TravellerProfileFormData["roomPreference"],
                }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Select room type</option>
              <option value="single">Single room</option>
              <option value="double">Double sharing</option>
              <option value="triple">Triple sharing</option>
              <option value="dormitory">Dormitory</option>
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Department details</span>
            <textarea
              value={form.departmentDetails}
              onChange={(event) => setForm((current) => ({ ...current, departmentDetails: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
              placeholder="Example: Computer Science, 2nd year, Section B"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Accommodation preference</span>
            <select
              value={form.accommodationPreference}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  accommodationPreference: event.target.value as TravellerProfileFormData["accommodationPreference"],
                }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Select type</option>
              <option value="hotel">Hotel</option>
              <option value="hostel">Hostel</option>
              <option value="resort">Resort</option>
              <option value="homestay">Homestay</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Flight preference</span>
            <select
              value={form.flightPreference}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  flightPreference: event.target.value as TravellerProfileFormData["flightPreference"],
                }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Select class</option>
              <option value="economy">Economy</option>
              <option value="business">Business</option>
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Medical conditions</span>
            <textarea
              value={form.medicalConditions}
              onChange={(event) => setForm((current) => ({ ...current, medicalConditions: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
              placeholder="Optional"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Emergency contact name</span>
            <input
              type="text"
              value={form.emergencyContactName}
              onChange={(event) => setForm((current) => ({ ...current, emergencyContactName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Emergency contact phone</span>
            <input
              type="text"
              value={form.emergencyContactPhone}
              onChange={(event) => setForm((current) => ({ ...current, emergencyContactPhone: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Emergency contact relation</span>
            <input
              type="text"
              value={form.emergencyContactRelation}
              onChange={(event) => setForm((current) => ({ ...current, emergencyContactRelation: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>
        </section>

        {error ? <p className="mt-4 rounded-xl border border-[#d3b5a8] bg-[#fff2eb] px-3 py-2 text-sm text-[#8e3a2b]">{error}</p> : null}
        {success ? <p className="mt-4 rounded-xl border border-[#c8d9be] bg-[#ecf7e8] px-3 py-2 text-sm text-[#345336]">{success}</p> : null}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => void save()}
            className="button-white-text focus-ring rounded-lg bg-[#201911] px-5 py-2 text-sm font-semibold transition hover:bg-[#120f0b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save profile"}
          </button>
        </div>
      </div>
    </main>
  );
}
