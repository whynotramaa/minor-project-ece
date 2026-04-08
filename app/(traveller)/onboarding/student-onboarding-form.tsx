"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  type TravellerProfileFormData,
  validateTravellerProfileData,
} from "@/lib/profile-validation";

const STEP_TITLES = ["Personal details", "Residence and academic details", "Health and safety"];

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

export function TravellerOnboardingForm() {
  const router = useRouter();
  const saveTravellerProfile = useMutation(api.profiles.saveTravellerProfile);
  const profile = useQuery(api.profiles.getTravellerProfile);

  const [form, setForm] = useState<TravellerProfileFormData>(() => createDefaultFormData());
  const [stepIndex, setStepIndex] = useState(0);
  const [skippedSteps, setSkippedSteps] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
      setStepIndex(Math.min(Math.max((profile.onboardingStep ?? 1) - 1, 0), STEP_TITLES.length - 1));
      setSkippedSteps(profile.skippedSteps ?? []);
    }

    setHydrated(true);
  }, [hydrated, profile]);

  const stepNumber = stepIndex + 1;
  const atLastStep = stepIndex === STEP_TITLES.length - 1;

  const progressLabel = useMemo(() => `Step ${stepNumber} of ${STEP_TITLES.length}`, [stepNumber]);

  const persist = async (nextStep: number, completed: boolean, skipped: number[]) => {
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
      onboardingCompleted: completed,
      onboardingStep: nextStep,
      skippedSteps: skipped,
    });
  };

  const handleNext = async () => {
    const validationError = validateTravellerProfileData(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSaving(true);

    try {
      if (atLastStep) {
        await persist(STEP_TITLES.length, true, skippedSteps);
        router.push("/dashboard");
        router.refresh();
        return;
      }

      const nextStepIndex = stepIndex + 1;
      await persist(nextStepIndex + 1, false, skippedSteps);
      setStepIndex(nextStepIndex);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save onboarding details.");
    } finally {
      setSaving(false);
    }
  };

  const handleSkip = async () => {
    setError(null);
    setSaving(true);

    const newSkipped = Array.from(new Set([...skippedSteps, stepNumber])).sort((a, b) => a - b);

    try {
      if (atLastStep) {
        await persist(STEP_TITLES.length, true, newSkipped);
        router.push("/dashboard");
        router.refresh();
        return;
      }

      const nextStepIndex = stepIndex + 1;
      await persist(nextStepIndex + 1, false, newSkipped);
      setSkippedSteps(newSkipped);
      setStepIndex(nextStepIndex);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to skip this step.");
    } finally {
      setSaving(false);
    }
  };

  if (!hydrated && profile === undefined) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[#f9f3e8] px-6 py-8 text-sm text-[#6c5a3f]">
          Loading onboarding details...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-6 sm:px-8 sm:py-7 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-serif text-3xl text-[#2a2218]">Student onboarding</p>
            <p className="mt-2 text-sm text-[#65523a]">
              {progressLabel}. Every step is skippable and you can edit details later.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Skip for now
          </Link>
        </header>

        <ol className="mt-6 grid gap-2 sm:grid-cols-3">
          {STEP_TITLES.map((title, index) => {
            const current = index === stepIndex;
            const done = index < stepIndex || skippedSteps.includes(index + 1);
            return (
              <li
                key={title}
                className={`rounded-xl border px-3 py-2 text-sm ${current
                  ? "border-[#2f2617] bg-[#efe2cb] text-[#2f2617]"
                  : done
                    ? "border-[#d2c19f] bg-[#f7efde] text-[#5f4d33]"
                    : "border-[#ddcfb7] bg-[#fff9f0] text-[#7a6648]"
                  }`}
              >
                <span className="block text-xs uppercase tracking-[0.08em]">Step {index + 1}</span>
                <span className="mt-1 block font-medium">{title}</span>
              </li>
            );
          })}
        </ol>

        <section className="mt-6 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-4 sm:p-5">
          {stepIndex === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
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
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Nationality</span>
                <input
                  type="text"
                  value={form.nationality}
                  onChange={(event) => setForm((current) => ({ ...current, nationality: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
                  placeholder="Indian"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">ID proof type</span>
                <select
                  value={form.idProofType}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      idProofType: event.target.value as TravellerProfileFormData["idProofType"],
                    }))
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
                  placeholder="Optional for now"
                />
              </label>
            </div>
          ) : null}

          {stepIndex === 1 ? (
            <div className="grid gap-4 sm:grid-cols-2">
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
            </div>
          ) : null}

          {stepIndex === 2 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Medical conditions</span>
                <textarea
                  value={form.medicalConditions}
                  onChange={(event) => setForm((current) => ({ ...current, medicalConditions: event.target.value }))}
                  className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
                  placeholder="Optional. Share anything relevant for safe travel planning."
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
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Relationship</span>
                <input
                  type="text"
                  value={form.emergencyContactRelation}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, emergencyContactRelation: event.target.value }))
                  }
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
                  placeholder="Parent, sibling, spouse"
                />
              </label>
            </div>
          ) : null}
        </section>

        {error ? <p className="mt-4 rounded-xl border border-[#d3b5a8] bg-[#fff2eb] px-3 py-2 text-sm text-[#8e3a2b]">{error}</p> : null}

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={saving || stepIndex === 0}
            onClick={() => setStepIndex((current) => Math.max(current - 1, 0))}
            className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Previous
          </button>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSkip()}
              className="focus-ring rounded-lg border border-[#c6b79e] bg-[#f6efdf] px-4 py-2 text-sm text-[#5a4a32] transition hover:bg-[#eee3cd] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : atLastStep ? "Skip and finish" : "Skip step"}
            </button>

            <button
              type="button"
              disabled={saving}
              onClick={() => void handleNext()}
              className="button-white-text focus-ring rounded-lg bg-[#201911] px-4 py-2 text-sm font-semibold transition hover:bg-[#120f0b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? "Saving..." : atLastStep ? "Complete onboarding" : "Save and continue"}
            </button>
          </div>
        </footer>
      </div>
    </main>
  );
}
