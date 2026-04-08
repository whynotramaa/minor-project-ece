"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

type FormState = {
  fullName: string;
  hostelName: string;
  departmentName: string;
};

function createDefaultForm(): FormState {
  return {
    fullName: "",
    hostelName: "",
    departmentName: "",
  };
}

function toOptional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validateForm(form: FormState): string | null {
  const missing: string[] = [];

  if (!form.fullName.trim()) missing.push("Full name");
  if (!form.hostelName.trim()) missing.push("Hostel name");
  if (!form.departmentName.trim()) missing.push("Department");

  if (missing.length > 0) {
    return `Please complete: ${missing.join(", ")}.`;
  }

  return null;
}

export function WardenOnboardingForm() {
  const router = useRouter();
  const profile = useQuery(api.profiles.getAgentProfile);
  const saveProfile = useMutation(api.profiles.saveAgentProfile);

  const [form, setForm] = useState<FormState>(() => createDefaultForm());
  const [hydrated, setHydrated] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (profile === undefined || hydrated) {
      return;
    }

    if (profile) {
      setForm({
        fullName: profile.fullName ?? "",
        hostelName: profile.agencyName ?? "",
        departmentName: profile.businessDescription ?? "",
      });
    }

    setHydrated(true);
  }, [hydrated, profile]);

  const submit = async () => {
    const validationError = validateForm(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSaving(true);

    try {
      await saveProfile({
        fullName: toOptional(form.fullName),
        agencyName: toOptional(form.hostelName),
        businessDescription: toOptional(form.departmentName),
        preKycStatus: "ready_for_kyc",
        onboardingCompleted: true,
        onboardingStep: 1,
        skippedSteps: [],
      });

      router.push("/warden");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save onboarding details.");
    } finally {
      setSaving(false);
    }
  };

  if (!hydrated && profile === undefined) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[860px] rounded-3xl border border-[#e5d8c3] bg-[#f9f3e8] px-6 py-8 text-sm text-[#6c5a3f]">
          Loading onboarding details...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[860px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-6 sm:px-8 sm:py-7 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-serif text-3xl text-[#2a2218]">Warden onboarding</p>
            <p className="mt-2 text-sm text-[#65523a]">
              Complete this non-skippable profile to activate your warden workspace.
            </p>
          </div>
          <Link
            href="/"
            className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Back to home
          </Link>
        </header>

        <section className="mt-6 grid gap-4 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-4 sm:p-5">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Full name</span>
            <input
              type="text"
              value={form.fullName}
              onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Hostel name</span>
            <input
              type="text"
              value={form.hostelName}
              onChange={(event) => setForm((current) => ({ ...current, hostelName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Department</span>
            <input
              type="text"
              value={form.departmentName}
              onChange={(event) => setForm((current) => ({ ...current, departmentName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>
        </section>

        {error ? <p className="mt-4 rounded-xl border border-[#d3b5a8] bg-[#fff2eb] px-3 py-2 text-sm text-[#8e3a2b]">{error}</p> : null}

        <footer className="mt-5 flex justify-end">
          <button
            type="button"
            disabled={saving}
            onClick={() => void submit()}
            className="button-white-text focus-ring rounded-lg bg-[#201911] px-4 py-2 text-sm font-semibold transition hover:bg-[#120f0b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Saving..." : "Complete onboarding"}
          </button>
        </footer>
      </div>
    </main>
  );
}
