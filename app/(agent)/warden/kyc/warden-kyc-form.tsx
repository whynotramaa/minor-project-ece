"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

type KycDocumentType = "pan_card" | "profile_photo" | "agency_logo" | "business_proof";
type KycStatus = "draft" | "submitted" | "pending" | "approved" | "rejected";
type AppRole = "student" | "warden";

type KycFormState = {
  fullName: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  panNumber: string;
  hostelName: string;
  departmentName: string;
  termsAccepted: boolean;
};

type DocumentDescriptor = {
  type: KycDocumentType;
  label: string;
  description: string;
  required: boolean;
  accept: string;
};

const DEFAULT_ALLOWED_MIME_TYPES: Record<KycDocumentType, ReadonlyArray<string>> = {
  pan_card: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  profile_photo: ["image/jpeg", "image/png", "image/webp"],
  agency_logo: ["image/jpeg", "image/png", "image/webp"],
  business_proof: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
};

const DEFAULT_MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function createDefaultFormState(): KycFormState {
  return {
    fullName: "",
    dateOfBirth: "",
    phoneNumber: "",
    email: "",
    panNumber: "",
    hostelName: "",
    departmentName: "",
    termsAccepted: false,
  };
}

function toOptional(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getStatusBadgeClass(status: KycStatus) {
  if (status === "approved") {
    return "border-[#4b7f4f] bg-[#e6f4e8] text-[#1f4d27]";
  }

  if (status === "rejected") {
    return "border-[#9a4a3a] bg-[#fdece7] text-[#7b2f20]";
  }

  if (status === "pending" || status === "submitted") {
    return "border-[#9f814f] bg-[#fff1db] text-[#684a1d]";
  }

  return "border-[#8d7752] bg-[#f2e5ce] text-[#4f3a1f]";
}

function getStatusLabel(status: KycStatus) {
  if (status === "submitted") {
    return "Submitted";
  }

  if (status === "pending") {
    return "Pending review";
  }

  if (status === "approved") {
    return "Approved";
  }

  if (status === "rejected") {
    return "Rejected";
  }

  return "Draft";
}

function getStepTitles(role: AppRole) {
  return role === "warden"
    ? ["Personal", "Hostel details", "Documents", "Review"]
    : ["Personal", "Documents", "Review"];
}

function getDocuments(role: AppRole): DocumentDescriptor[] {
  const common: DocumentDescriptor[] = [
    {
      type: "pan_card",
      label: "PAN card",
      description: "Government ID for identity verification.",
      required: true,
      accept: "image/png,image/jpeg,image/webp,application/pdf",
    },
    {
      type: "profile_photo",
      label: "Profile photo",
      description: "Clear face photo used during trust and support checks.",
      required: true,
      accept: "image/png,image/jpeg,image/webp",
    },
  ];

  if (role === "student") {
    return common;
  }

  return [
    ...common,
    {
      type: "agency_logo",
      label: "Hostel logo",
      description: "Logo for your hostel profile and verification identity.",
      required: true,
      accept: "image/png,image/jpeg,image/webp",
    },
    {
      type: "business_proof",
      label: "Hostel proof",
      description: "Optional supporting proof for faster admin review.",
      required: false,
      accept: "image/png,image/jpeg,image/webp,application/pdf",
    },
  ];
}

export function AgentKycForm() {
  const router = useRouter();

  const data = useQuery(api.kyc.getMyAgentKyc);
  const saveDraft = useMutation(api.kyc.saveMyAgentKycDraft);
  const generateUploadUrl = useMutation(api.kyc.generateKycUploadUrl);
  const attachDocument = useMutation(api.kyc.attachKycDocument);
  const removeDocument = useMutation(api.kyc.removeKycDocument);
  const submitKyc = useMutation(api.kyc.submitMyAgentKyc);

  const role: AppRole = data?.role === "student" ? "student" : "warden";
  const roleLabel = role === "warden" ? "Warden" : "Student";
  const backHref = role === "warden" ? "/warden" : "/dashboard";

  const stepTitles = useMemo(() => getStepTitles(role), [role]);
  const documents = useMemo(() => getDocuments(role), [role]);

  const [form, setForm] = useState<KycFormState>(() => createDefaultFormState());
  const [stepIndex, setStepIndex] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingType, setUploadingType] = useState<KycDocumentType | null>(null);

  useEffect(() => {
    if (data === undefined || hydrated) {
      return;
    }

    const source = data.warden;
    const defaults = data.profileDefaults;

    setForm({
      fullName: source?.fullName ?? defaults.fullName ?? "",
      dateOfBirth: source?.dateOfBirth ?? defaults.dateOfBirth ?? "",
      phoneNumber: source?.phoneNumber ?? defaults.phoneNumber ?? "",
      email: source?.email ?? defaults.email ?? "",
      panNumber: source?.panNumber ?? defaults.panNumber ?? "",
      hostelName: source?.agencyName ?? defaults.agencyName ?? "",
      departmentName: source?.businessDescription ?? defaults.businessDescription ?? "",
      termsAccepted: source?.termsAccepted ?? false,
    });

    const persistedStep = Math.min(Math.max((source?.kycStep ?? 1) - 1, 0), stepTitles.length - 1);
    setStepIndex(persistedStep);
    setHydrated(true);
  }, [data, hydrated, stepTitles.length]);

  const status: KycStatus = (data?.warden?.kycStatus as KycStatus | undefined) ?? "draft";
  const canEdit = status === "draft" || status === "rejected";
  const atLastStep = stepIndex === stepTitles.length - 1;
  const currentStep = stepTitles[stepIndex] ?? stepTitles[0];

  const documentByType = useMemo(() => {
    const map = new Map<KycDocumentType, (NonNullable<typeof data>["documents"])[number]>();
    for (const document of data?.documents ?? []) {
      map.set(document.documentType as KycDocumentType, document);
    }
    return map;
  }, [data?.documents]);

  const maxUploadBytes = data?.uploadConstraints.maxFileSizeBytes ?? DEFAULT_MAX_UPLOAD_BYTES;
  const allowedMimeTypes = data?.uploadConstraints.allowedMimeTypes ?? DEFAULT_ALLOWED_MIME_TYPES;

  const validateStep = (index: number): string | null => {
    const step = stepTitles[index];

    if (step === "Personal") {
      const missing: string[] = [];
      if (!form.fullName.trim()) missing.push("Full name");
      if (!form.dateOfBirth.trim()) missing.push("Date of birth");
      if (!form.email.trim()) missing.push("Email");

      if (missing.length > 0) {
        return `Please complete: ${missing.join(", ")}.`;
      }
    }

    if (step === "Hostel details") {
      const missing: string[] = [];
      if (!form.hostelName.trim()) missing.push("Hostel name");
      if (!form.departmentName.trim()) missing.push("Department");

      if (missing.length > 0) {
        return `Please complete: ${missing.join(", ")}.`;
      }
    }

    if (step === "Documents") {
      const missingDocs = documents
        .filter((document) => document.required && !documentByType.get(document.type))
        .map((document) => document.label);

      if (missingDocs.length > 0) {
        return `Please upload: ${missingDocs.join(", ")}.`;
      }
    }

    if (step === "Review" && !form.termsAccepted) {
      return "You must accept the compliance declaration before submission.";
    }

    return null;
  };

  const persistDraft = async (nextStep: number) => {
    await saveDraft({
      fullName: toOptional(form.fullName),
      dateOfBirth: toOptional(form.dateOfBirth),
      phoneNumber: toOptional(form.phoneNumber),
      email: toOptional(form.email),
      panNumber: toOptional(form.panNumber),
      agencyName: role === "warden" ? toOptional(form.hostelName) : undefined,
      businessDescription: role === "warden" ? toOptional(form.departmentName) : undefined,
      termsAccepted: form.termsAccepted,
      kycStep: nextStep,
    });
  };

  const handleNext = async () => {
    if (!canEdit) {
      return;
    }

    const stepError = validateStep(stepIndex);
    if (stepError) {
      setError(stepError);
      return;
    }

    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      if (atLastStep) {
        await persistDraft(stepTitles.length);
        await submitKyc({});
        setNotice("KYC submitted successfully. The admin team will review your profile shortly.");
        router.refresh();
        return;
      }

      const nextIndex = stepIndex + 1;
      await persistDraft(nextIndex + 1);
      setStepIndex(nextIndex);
      setNotice("Draft saved.");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Unable to continue right now.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!canEdit) {
      return;
    }

    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      await persistDraft(stepIndex + 1);
      setNotice("Draft saved.");
      router.refresh();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const handleDocumentUpload = async (documentType: KycDocumentType, file: File | null) => {
    if (!file || !canEdit) {
      return;
    }

    const normalizedType = file.type.trim().toLowerCase();
    const allowedForType = allowedMimeTypes[documentType] ?? [];

    if (file.size > maxUploadBytes) {
      setError(`File is too large. Max file size is ${formatBytes(maxUploadBytes)}.`);
      return;
    }

    if (normalizedType.length > 0 && allowedForType.length > 0 && !allowedForType.includes(normalizedType)) {
      setError(`Unsupported file type. Allowed: ${allowedForType.join(", ")}.`);
      return;
    }

    setError(null);
    setNotice(null);
    setUploadingType(documentType);

    try {
      const uploadConfig = await generateUploadUrl({});
      const uploadResponse = await fetch(uploadConfig.uploadUrl, {
        method: "POST",
        headers: normalizedType ? { "Content-Type": normalizedType } : undefined,
        body: file,
      });

      if (!uploadResponse.ok) {
        throw new Error("Unable to upload file to storage");
      }

      const payload = (await uploadResponse.json()) as { storageId?: string };
      if (!payload.storageId) {
        throw new Error("Storage upload did not return a storage id");
      }

      await attachDocument({
        documentType,
        storageId: payload.storageId as never,
        fileName: file.name,
      });

      setNotice(`${documents.find((doc) => doc.type === documentType)?.label ?? "Document"} uploaded.`);
      router.refresh();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload document.");
    } finally {
      setUploadingType(null);
    }
  };

  const handleDocumentRemove = async (documentType: KycDocumentType) => {
    if (!canEdit) {
      return;
    }

    setError(null);
    setNotice(null);
    setUploadingType(documentType);

    try {
      await removeDocument({ documentType });
      setNotice("Document removed.");
      router.refresh();
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : "Unable to remove document.");
    } finally {
      setUploadingType(null);
    }
  };

  if (!hydrated) {
    return (
      <main className="min-h-screen bg-[radial-gradient(circle_at_8%_0%,#d4bc9570_0%,transparent_35%),radial-gradient(circle_at_90%_4%,#d7c2a270_0%,transparent_42%),linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[1020px] rounded-3xl border border-[#e5d8c3] bg-[#f9f3e8] px-6 py-8 text-sm text-[#6c5a3f]">
          Loading KYC workspace...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_8%_0%,#d4bc9570_0%,transparent_35%),radial-gradient(circle_at_90%_4%,#d7c2a270_0%,transparent_42%),linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1020px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-6 shadow-[0_24px_70px_-48px_rgba(39,28,14,0.55)] sm:px-8 sm:py-7 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#6a573b]">Phase 4 - {roleLabel} trust pipeline</p>
            <p className="mt-2 font-serif text-3xl text-[#2a2218]">{roleLabel} verification</p>
            <p className="mt-2 max-w-[640px] text-sm text-[#65523a]">
              Submit the required identity details and documents to complete compliance review and unlock verified access.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${getStatusBadgeClass(status)}`}>
              {getStatusLabel(status)}
            </span>
            <Link
              href={backHref}
              className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
            >
              Back to workspace
            </Link>
          </div>
        </header>

        {(status === "submitted" || status === "pending" || status === "approved") && (
          <section className="mt-5 rounded-2xl border border-[#dcc59a] bg-[#fff2dc] p-4 text-sm text-[#6a4d23]">
            {status === "approved"
              ? "Your KYC is approved. This record is now locked."
              : "Your KYC is currently in review. Editing is paused until the review decision is complete."}
            {data?.warden?.reviewReason ? (
              <p className="mt-2 text-[#6a4d23]">Latest reviewer note: {data.warden.reviewReason}</p>
            ) : null}
          </section>
        )}

        {status === "rejected" && data?.warden?.reviewReason ? (
          <section className="mt-5 rounded-2xl border border-[#d9a99d] bg-[#fdefeb] p-4 text-sm text-[#7b3427]">
            Rejected reason: {data.warden.reviewReason}
          </section>
        ) : null}

        <ol className={`mt-6 grid gap-2 ${role === "warden" ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-3"}`}>
          {stepTitles.map((title, index) => {
            const done = index < stepIndex;
            const current = index === stepIndex;
            return (
              <li
                key={title}
                className={`rounded-2xl border px-3 py-3 text-sm transition ${current
                  ? "border-[#2f2617] bg-[#efe2cb] text-[#2f2617]"
                  : done
                    ? "border-[#d2c19f] bg-[#f7efde] text-[#5f4d33]"
                    : "border-[#ddcfb7] bg-[#fff9f0] text-[#7a6648]"
                  }`}
              >
                <span className="font-mono text-[11px] uppercase tracking-[0.12em]">Step {index + 1}</span>
                <span className="mt-1 block font-medium">{title}</span>
              </li>
            );
          })}
        </ol>

        <section className="mt-6 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-4 sm:p-5">
          {currentStep === "Personal" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Full name</span>
                <input
                  type="text"
                  value={form.fullName}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, fullName: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Date of birth</span>
                <input
                  type="date"
                  value={form.dateOfBirth}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, dateOfBirth: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Email</span>
                <input
                  type="email"
                  value={form.email}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Phone number (optional)</span>
                <input
                  type="text"
                  value={form.phoneNumber}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, phoneNumber: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">PAN number (optional)</span>
                <input
                  type="text"
                  value={form.panNumber}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, panNumber: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>
            </div>
          ) : null}

          {currentStep === "Hostel details" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Hostel name</span>
                <input
                  type="text"
                  value={form.hostelName}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, hostelName: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-[#3f3224]">Department</span>
                <input
                  type="text"
                  value={form.departmentName}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, departmentName: event.target.value }))}
                  className="focus-ring h-11 w-full rounded-xl border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16] disabled:cursor-not-allowed disabled:opacity-65"
                />
              </label>
            </div>
          ) : null}

          {currentStep === "Documents" ? (
            <div className="space-y-3">
              <p className="text-sm text-[#5d4c34]">
                Upload clear files for each required document. Max file size is {formatBytes(maxUploadBytes)}.
              </p>
              <div className="grid gap-3 md:grid-cols-2">
                {documents.map((document) => {
                  const uploaded = documentByType.get(document.type);
                  const uploading = uploadingType === document.type;
                  const inputId = `kyc-upload-${document.type}`;

                  return (
                    <article
                      key={document.type}
                      className="rounded-2xl border border-[#d8c9ae] bg-[#fffbf3] p-4 shadow-[0_12px_32px_-28px_rgba(44,30,11,0.65)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-[#2f2617]">{document.label}</p>
                          <p className="mt-1 text-xs text-[#6f5b3e]">{document.description}</p>
                        </div>
                        <span
                          className={`rounded-full border px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${uploaded
                            ? "border-[#4d7c4f] bg-[#e8f4e8] text-[#2f6134]"
                            : document.required
                              ? "border-[#a17a47] bg-[#fff1db] text-[#744d1b]"
                              : "border-[#bca686] bg-[#f4ead8] text-[#6f5b3e]"
                            }`}
                        >
                          {uploaded ? "Uploaded" : document.required ? "Required" : "Optional"}
                        </span>
                      </div>

                      {uploaded ? (
                        <div className="mt-3 rounded-xl border border-[#d7c8ad] bg-[#fff7ea] px-3 py-2 text-xs text-[#5b4830]">
                          <p className="truncate font-medium">{uploaded.fileName}</p>
                          <p className="mt-1">{formatBytes(uploaded.sizeBytes)}</p>
                          {uploaded.url ? (
                            <a
                              href={uploaded.url}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-2 inline-flex text-xs font-semibold text-[#5c3a12] underline decoration-[#b89562] underline-offset-2"
                            >
                              Preview file
                            </a>
                          ) : null}
                        </div>
                      ) : null}

                      {canEdit ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          <input
                            id={inputId}
                            type="file"
                            accept={document.accept}
                            className="hidden"
                            onChange={(event) => {
                              const file = event.target.files?.[0] ?? null;
                              void handleDocumentUpload(document.type, file);
                              event.currentTarget.value = "";
                            }}
                          />
                          <label
                            htmlFor={inputId}
                            className="focus-ring cursor-pointer rounded-lg border border-[#2f2617] bg-[#2f2617] px-3 py-2 text-xs font-medium text-white transition hover:bg-[#17120c]"
                          >
                            {uploading ? "Uploading..." : uploaded ? "Replace" : "Upload"}
                          </label>
                          {uploaded ? (
                            <button
                              type="button"
                              disabled={uploading}
                              onClick={() => void handleDocumentRemove(document.type)}
                              className="focus-ring rounded-lg border border-[#d3b9a2] bg-[#fff4eb] px-3 py-2 text-xs font-medium text-[#7b3427] transition hover:bg-[#fbe6d8] disabled:opacity-60"
                            >
                              Remove
                            </button>
                          ) : null}
                        </div>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            </div>
          ) : null}

          {currentStep === "Review" ? (
            <div className="space-y-4">
              <div className="rounded-2xl border border-[#d8c9ae] bg-[#fff6e6] p-4">
                <p className="font-serif text-xl text-[#2f2617]">Review summary</p>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="font-medium text-[#5d4c34]">Name</dt>
                    <dd className="text-[#2f2617]">{form.fullName || "-"}</dd>
                  </div>
                  <div>
                    <dt className="font-medium text-[#5d4c34]">Email</dt>
                    <dd className="text-[#2f2617]">{form.email || "-"}</dd>
                  </div>
                  {role === "warden" ? (
                    <>
                      <div>
                        <dt className="font-medium text-[#5d4c34]">Hostel</dt>
                        <dd className="text-[#2f2617]">{form.hostelName || "-"}</dd>
                      </div>
                      <div>
                        <dt className="font-medium text-[#5d4c34]">Department</dt>
                        <dd className="text-[#2f2617]">{form.departmentName || "-"}</dd>
                      </div>
                    </>
                  ) : null}
                  <div>
                    <dt className="font-medium text-[#5d4c34]">Required docs uploaded</dt>
                    <dd className="text-[#2f2617]">
                      {documents.filter((doc) => doc.required).every((doc) => Boolean(documentByType.get(doc.type)))
                        ? "Yes"
                        : "No"}
                    </dd>
                  </div>
                </dl>
              </div>

              <label className="flex items-start gap-3 rounded-2xl border border-[#dcc59a] bg-[#fff1db] p-4 text-sm text-[#62431a]">
                <input
                  type="checkbox"
                  checked={form.termsAccepted}
                  disabled={!canEdit}
                  onChange={(event) => setForm((current) => ({ ...current, termsAccepted: event.target.checked }))}
                  className="mt-1 h-4 w-4 rounded border-[#b58d57] text-[#2f2617]"
                />
                <span>
                  I confirm these details are accurate and I authorize Orbya to use this data for compliance review,
                  trust checks, and account verification.
                </span>
              </label>
            </div>
          ) : null}
        </section>

        {error ? (
          <p className="mt-4 rounded-xl border border-[#d6a79b] bg-[#fdece7] px-4 py-3 text-sm text-[#7a2e1f]">{error}</p>
        ) : null}
        {notice ? (
          <p className="mt-4 rounded-xl border border-[#b2cda8] bg-[#edf8ea] px-4 py-3 text-sm text-[#28562d]">{notice}</p>
        ) : null}

        <div className="mt-6 flex flex-wrap justify-between gap-2">
          <button
            type="button"
            onClick={() => setStepIndex((current) => Math.max(current - 1, 0))}
            disabled={stepIndex === 0 || saving}
            className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            Back
          </button>

          <div className="flex flex-wrap gap-2">
            {canEdit ? (
              <button
                type="button"
                onClick={() => void handleSaveDraft()}
                disabled={saving || uploadingType !== null}
                className="focus-ring rounded-lg border border-[#ccb792] bg-[#fff4e4] px-4 py-2 text-sm text-[#4f3a1f] transition hover:bg-[#f7ead3] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save draft"}
              </button>
            ) : null}

            {canEdit ? (
              <button
                type="button"
                onClick={() => void handleNext()}
                disabled={saving || uploadingType !== null}
                className="focus-ring rounded-lg border border-[#2f2617] bg-[#2f2617] px-4 py-2 text-sm text-white transition hover:bg-[#17120c] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? "Working..." : atLastStep ? "Submit for review" : "Save and continue"}
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </main>
  );
}
