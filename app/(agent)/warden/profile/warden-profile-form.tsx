"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  type AgentProfileFormData,
  validateAgentOnboardingCompletion,
} from "@/lib/profile-validation";

function createDefaultFormData(): AgentProfileFormData {
  return {
    fullName: "",
    dateOfBirth: "",
    phoneNumber: "",
    agencyName: "",
    businessType: "",
    yearsInBusiness: "",
    businessDescription: "",
    officeAddress: "",
    panNumber: "",
    gstNumber: "",
    businessRegistrationNumber: "",
    accountHolderName: "",
    bankAccountNumber: "",
    ifscCode: "",
    bankName: "",
    upiId: "",
    displayName: "",
    bio: "",
    specializations: [],
    languagesSpokenCsv: "",
    supportedDestinationsCsv: "",
    packageTypesOfferedCsv: "",
    pricingStrategy: "",
    cancellationPolicy: "",
    refundRules: "",
  };
}

function toOptional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function AgentProfileForm() {
  const profile = useQuery(api.profiles.getAgentProfile);
  const saveAgentProfile = useMutation(api.profiles.saveAgentProfile);

  const [form, setForm] = useState<AgentProfileFormData>(() => createDefaultFormData());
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
        fullName: profile.fullName ?? "",
        dateOfBirth: profile.dateOfBirth ?? "",
        phoneNumber: profile.phoneNumber ?? "",
        agencyName: profile.agencyName ?? "",
        businessType: profile.businessType ?? "",
        yearsInBusiness: profile.yearsInBusiness?.toString() ?? "",
        businessDescription: profile.businessDescription ?? "",
        officeAddress: profile.officeAddress ?? "",
        panNumber: profile.panNumber ?? "",
        gstNumber: profile.gstNumber ?? "",
        businessRegistrationNumber: profile.businessRegistrationNumber ?? "",
        accountHolderName: profile.accountHolderName ?? "",
        bankAccountNumber: profile.bankAccountNumber ?? "",
        ifscCode: profile.ifscCode ?? "",
        bankName: profile.bankName ?? "",
        upiId: profile.upiId ?? "",
        displayName: profile.displayName ?? "",
        bio: profile.bio ?? "",
        specializations: profile.specializations ?? [],
        languagesSpokenCsv: profile.languagesSpoken?.join(", ") ?? "",
        supportedDestinationsCsv: profile.supportedDestinations?.join(", ") ?? "",
        packageTypesOfferedCsv: profile.packageTypesOffered?.join(", ") ?? "",
        pricingStrategy: profile.pricingStrategy ?? "",
        cancellationPolicy: profile.cancellationPolicy ?? "",
        refundRules: profile.refundRules ?? "",
      });
    }

    setHydrated(true);
  }, [hydrated, profile]);

  const toggleSpecialization = (value: AgentProfileFormData["specializations"][number]) => {
    setForm((current) => {
      const exists = current.specializations.includes(value);
      return {
        ...current,
        specializations: exists
          ? current.specializations.filter((item) => item !== value)
          : [...current.specializations, value],
      };
    });
  };

  const save = async () => {
    if (profile?.onboardingCompleted) {
      const completionError = validateAgentOnboardingCompletion(form);
      if (completionError) {
        setError(completionError);
        return;
      }
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const yearsInBusiness = Number(form.yearsInBusiness);

      await saveAgentProfile({
        fullName: toOptional(form.fullName),
        dateOfBirth: toOptional(form.dateOfBirth),
        phoneNumber: toOptional(form.phoneNumber),
        agencyName: toOptional(form.agencyName),
        businessType: form.businessType || undefined,
        yearsInBusiness: Number.isFinite(yearsInBusiness) ? yearsInBusiness : undefined,
        businessDescription: toOptional(form.businessDescription),
        officeAddress: toOptional(form.officeAddress),
        panNumber: toOptional(form.panNumber),
        gstNumber: toOptional(form.gstNumber),
        businessRegistrationNumber: toOptional(form.businessRegistrationNumber),
        accountHolderName: toOptional(form.accountHolderName),
        bankAccountNumber: toOptional(form.bankAccountNumber),
        ifscCode: toOptional(form.ifscCode),
        bankName: toOptional(form.bankName),
        upiId: toOptional(form.upiId),
        displayName: toOptional(form.displayName),
        bio: toOptional(form.bio),
        specializations: form.specializations.length > 0 ? form.specializations : undefined,
        languagesSpokenCsv: toOptional(form.languagesSpokenCsv),
        supportedDestinationsCsv: toOptional(form.supportedDestinationsCsv),
        packageTypesOfferedCsv: toOptional(form.packageTypesOfferedCsv),
        pricingStrategy: form.pricingStrategy || undefined,
        cancellationPolicy: toOptional(form.cancellationPolicy),
        refundRules: toOptional(form.refundRules),
        preKycStatus: profile?.preKycStatus ?? "draft",
        onboardingCompleted: profile?.onboardingCompleted ?? false,
        onboardingStep: profile?.onboardingStep ?? 1,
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
            <p className="font-serif text-3xl text-[#2a2218]">Warden profile</p>
            <p className="mt-2 text-sm text-[#65523a]">Manage business identity, payouts, and operations data.</p>
          </div>
          <Link
            href="/warden"
            className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Back to workspace
          </Link>
        </header>

        <section className="mt-6 grid gap-4 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-4 sm:grid-cols-2 sm:p-5">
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
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Date of birth</span>
            <input
              type="date"
              value={form.dateOfBirth}
              onChange={(event) => setForm((current) => ({ ...current, dateOfBirth: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Phone number</span>
            <input
              type="text"
              value={form.phoneNumber}
              onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Agency name</span>
            <input
              type="text"
              value={form.agencyName}
              onChange={(event) => setForm((current) => ({ ...current, agencyName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Business type</span>
            <select
              value={form.businessType}
              onChange={(event) =>
                setForm((current) => ({ ...current, businessType: event.target.value as AgentProfileFormData["businessType"] }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Select business type</option>
              <option value="individual">Individual</option>
              <option value="company">Company</option>
              <option value="partnership">Partnership</option>
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Years in business</span>
            <input
              type="number"
              min={0}
              value={form.yearsInBusiness}
              onChange={(event) => setForm((current) => ({ ...current, yearsInBusiness: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Business description</span>
            <textarea
              value={form.businessDescription}
              onChange={(event) => setForm((current) => ({ ...current, businessDescription: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Office address</span>
            <textarea
              value={form.officeAddress}
              onChange={(event) => setForm((current) => ({ ...current, officeAddress: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">PAN number</span>
            <input
              type="text"
              value={form.panNumber}
              onChange={(event) => setForm((current) => ({ ...current, panNumber: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">GST number</span>
            <input
              type="text"
              value={form.gstNumber}
              onChange={(event) => setForm((current) => ({ ...current, gstNumber: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Business registration number</span>
            <input
              type="text"
              value={form.businessRegistrationNumber}
              onChange={(event) => setForm((current) => ({ ...current, businessRegistrationNumber: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Account holder name</span>
            <input
              type="text"
              value={form.accountHolderName}
              onChange={(event) => setForm((current) => ({ ...current, accountHolderName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Bank account number</span>
            <input
              type="text"
              value={form.bankAccountNumber}
              onChange={(event) => setForm((current) => ({ ...current, bankAccountNumber: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">IFSC code</span>
            <input
              type="text"
              value={form.ifscCode}
              onChange={(event) => setForm((current) => ({ ...current, ifscCode: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Bank name</span>
            <input
              type="text"
              value={form.bankName}
              onChange={(event) => setForm((current) => ({ ...current, bankName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">UPI ID</span>
            <input
              type="text"
              value={form.upiId}
              onChange={(event) => setForm((current) => ({ ...current, upiId: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Display name</span>
            <input
              type="text"
              value={form.displayName}
              onChange={(event) => setForm((current) => ({ ...current, displayName: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Languages spoken</span>
            <input
              type="text"
              value={form.languagesSpokenCsv}
              onChange={(event) => setForm((current) => ({ ...current, languagesSpokenCsv: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Bio</span>
            <textarea
              value={form.bio}
              onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Supported destinations</span>
            <input
              type="text"
              value={form.supportedDestinationsCsv}
              onChange={(event) => setForm((current) => ({ ...current, supportedDestinationsCsv: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Package types offered</span>
            <input
              type="text"
              value={form.packageTypesOfferedCsv}
              onChange={(event) => setForm((current) => ({ ...current, packageTypesOfferedCsv: event.target.value }))}
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            />
          </label>

          <fieldset className="sm:col-span-2 rounded-xl border border-[#d4c6ad] bg-[#fffbf3] p-3">
            <legend className="px-1 text-xs uppercase tracking-[0.1em] text-[#7a6648]">Specializations</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                ["domestic", "Domestic"],
                ["international", "International"],
                ["honeymoon", "Honeymoon"],
                ["adventure", "Adventure"],
                ["luxury", "Luxury"],
              ].map(([value, label]) => {
                const selected = form.specializations.includes(value as AgentProfileFormData["specializations"][number]);
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => toggleSpecialization(value as AgentProfileFormData["specializations"][number])}
                    className={`focus-ring rounded-full border px-3 py-1 text-sm transition ${selected
                      ? "border-[#2f2617] bg-[#efe2cb] text-[#2f2617]"
                      : "border-[#d4c6ad] bg-white text-[#6b583d] hover:border-[#baa98d]"
                      }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Pricing strategy</span>
            <select
              value={form.pricingStrategy}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  pricingStrategy: event.target.value as AgentProfileFormData["pricingStrategy"],
                }))
              }
              className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
            >
              <option value="">Select strategy</option>
              <option value="fixed">Fixed</option>
              <option value="dynamic">Dynamic</option>
            </select>
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Cancellation policy</span>
            <textarea
              value={form.cancellationPolicy}
              onChange={(event) => setForm((current) => ({ ...current, cancellationPolicy: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
            />
          </label>

          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-[#3f3224]">Refund rules</span>
            <textarea
              value={form.refundRules}
              onChange={(event) => setForm((current) => ({ ...current, refundRules: event.target.value }))}
              className="focus-ring min-h-24 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 py-2 text-sm text-[#261f16]"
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
