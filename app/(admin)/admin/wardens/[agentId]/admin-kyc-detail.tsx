"use client";

import Link from "next/link";
import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { LogoutButton } from "@/components/auth/logout-button";
import { api } from "@/convex/_generated/api";

type ReviewDecision = "approved" | "rejected";

function getStatusBadgeClass(status: string) {
  if (status === "approved") return "border-[#4b7f4f] bg-[#e6f4e8] text-[#1f4d27]";
  if (status === "rejected") return "border-[#9a4a3a] bg-[#fdece7] text-[#7b2f20]";
  if (status === "pending" || status === "submitted") return "border-[#9f814f] bg-[#fff1db] text-[#684a1d]";
  return "border-[#8d7752] bg-[#f2e5ce] text-[#4f3a1f]";
}

function formatDate(timestamp: number | null | undefined) {
  if (!timestamp) {
    return "-";
  }

  return new Date(timestamp).toLocaleString();
}

export function AdminKycDetail({ agentId }: { agentId: string }) {
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const details = useQuery(api.kyc.getAdminAgentKycDetails, {
    agentId: agentId as never,
  });

  const markPending = useMutation(api.kyc.adminSetKycPending);
  const reviewKyc = useMutation(api.kyc.adminReviewKyc);

  const handleMoveToPending = async () => {
    setActionError(null);
    setActionNotice(null);
    setActionLoading(true);

    try {
      await markPending({ agentId: agentId as never });
      setActionNotice("Moved to pending review.");
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to update status.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDecision = async (decision: ReviewDecision) => {
    setActionError(null);
    setActionNotice(null);
    setActionLoading(true);

    try {
      await reviewKyc({
        agentId: agentId as never,
        decision,
        reason: decision === "rejected" ? rejectionReason : undefined,
      });

      setActionNotice(decision === "approved" ? "KYC approved." : "KYC rejected.");
      if (decision === "rejected") {
        setRejectionReason("");
      }
    } catch (error) {
      setActionError(error instanceof Error ? error.message : "Unable to submit review decision.");
    } finally {
      setActionLoading(false);
    }
  };

  if (details === undefined) {
    return (
      <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
        <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
          <p className="text-sm text-[#65523a]">Loading verification letter...</p>
        </div>
      </main>
    );
  }

  const applicantRole = details.warden.agencyName ? "warden" : "student";
  const applicantName = details.warden.fullName ?? details.user?.fullName ?? "Unnamed applicant";

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_8%_0%,#d4bc9570_0%,transparent_35%),radial-gradient(circle_at_90%_4%,#d7c2a270_0%,transparent_42%),linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1040px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-6 shadow-[0_24px_70px_-48px_rgba(39,28,14,0.55)] sm:px-8 sm:py-7 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#6a573b]">Admin verification desk</p>
            <p className="mt-2 font-serif text-3xl text-[#2a2218]">KYC verification letter</p>
            <p className="mt-2 text-sm text-[#65523a]">
              Record ID: {agentId} · Applicant role: {applicantRole}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/wardens"
              className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
            >
              Back to KYC table
            </Link>
            <LogoutButton />
          </div>
        </header>

        <article className="mt-6 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="text-sm text-[#5f4d33]">
              <p>To,</p>
              <p className="font-semibold text-[#2f2617]">Orbya Compliance Team</p>
              <p>Central Verification Desk</p>
            </div>
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase tracking-[0.12em] ${getStatusBadgeClass(details.warden.kycStatus)}`}
            >
              {details.warden.kycStatus}
            </span>
          </div>

          <p className="mt-5 text-sm text-[#2f2617]">
            Subject: Verification summary for {applicantName}
          </p>
          <p className="mt-3 text-sm leading-7 text-[#5f4d33]">
            This letter captures the full KYC submission context, supporting documents, and audit activity for
            administrative adjudication.
          </p>

          <section className="mt-5 grid gap-4 md:grid-cols-2">
            <article className="rounded-xl border border-[#d8c9ae] bg-[#fff4e4] p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-[#6f5b3e]">Applicant profile</p>
              <dl className="mt-2 space-y-2 text-sm text-[#2f2617]">
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Full name</dt>
                  <dd>{applicantName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Email</dt>
                  <dd>{details.warden.email || details.user?.email || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Phone</dt>
                  <dd>{details.warden.phoneNumber || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Hostel / Agency</dt>
                  <dd>{details.warden.agencyName || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Submitted at</dt>
                  <dd>{formatDate(details.warden.submittedAt)}</dd>
                </div>
              </dl>
            </article>

            <article className="rounded-xl border border-[#d8c9ae] bg-[#fff4e4] p-3">
              <p className="text-xs uppercase tracking-[0.12em] text-[#6f5b3e]">Business and payout</p>
              <dl className="mt-2 space-y-2 text-sm text-[#2f2617]">
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Business type</dt>
                  <dd>{details.warden.businessType || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">PAN</dt>
                  <dd>{details.warden.panNumber || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Account holder</dt>
                  <dd>{details.warden.accountHolderName || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">Bank account</dt>
                  <dd>{details.warden.bankAccountNumber || "-"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#6f5b3e]">IFSC / UPI</dt>
                  <dd>{details.warden.ifscCode || "-"} / {details.warden.upiId || "-"}</dd>
                </div>
              </dl>
            </article>
          </section>

          <section className="mt-5 rounded-xl border border-[#d8c9ae] bg-[#fff4e4] p-3">
            <p className="text-xs uppercase tracking-[0.12em] text-[#6f5b3e]">Attached documents</p>
            {details.documents.length === 0 ? (
              <p className="mt-2 text-sm text-[#65523a]">No KYC documents uploaded.</p>
            ) : (
              <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                {details.documents.map((document) => (
                  <li key={document._id} className="rounded-lg border border-[#d7c8ad] bg-[#fffbf3] px-3 py-2">
                    <p className="text-sm font-medium text-[#2f2617]">{document.documentType}</p>
                    <p className="mt-1 text-xs text-[#6f5b3e]">{document.fileName}</p>
                    {document.url ? (
                      <a
                        href={document.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex text-xs font-semibold text-[#5c3a12] underline decoration-[#b89562] underline-offset-2"
                      >
                        Open file
                      </a>
                    ) : (
                      <p className="mt-1 text-xs text-[#8a775d]">File URL unavailable</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="mt-5 rounded-xl border border-[#d8c9ae] bg-[#fff4e4] p-3">
            <p className="text-xs uppercase tracking-[0.12em] text-[#6f5b3e]">Audit trail</p>
            {details.auditLogs.length === 0 ? (
              <p className="mt-2 text-sm text-[#65523a]">No events yet.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {details.auditLogs.map((log) => (
                  <li key={log._id} className="rounded-lg border border-[#d7c8ad] bg-[#fffbf3] px-3 py-2 text-xs">
                    <p className="font-semibold uppercase tracking-[0.08em] text-[#4f3a1f]">{log.eventType}</p>
                    <p className="mt-1 text-[#6f5b3e]">
                      {formatDate(log.createdAt)} by {log.actorName || log.actorEmail || "Unknown admin"}
                    </p>
                    {log.fromStatus || log.toStatus ? (
                      <p className="mt-1 text-[#6f5b3e]">
                        {log.fromStatus || "-"} to {log.toStatus || "-"}
                      </p>
                    ) : null}
                    {log.reason ? <p className="mt-1 text-[#6f5b3e]">Reason: {log.reason}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>

          {actionError ? (
            <p className="mt-5 rounded-xl border border-[#d6a79b] bg-[#fdece7] px-4 py-3 text-sm text-[#7a2e1f]">{actionError}</p>
          ) : null}
          {actionNotice ? (
            <p className="mt-5 rounded-xl border border-[#b2cda8] bg-[#edf8ea] px-4 py-3 text-sm text-[#28562d]">{actionNotice}</p>
          ) : null}

          <div className="mt-5 flex flex-wrap gap-2">
            {details.warden.kycStatus === "submitted" ? (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => void handleMoveToPending()}
                className="focus-ring rounded-lg border border-[#2f2617] bg-[#2f2617] px-4 py-2 text-sm text-white transition hover:bg-[#17120c] disabled:opacity-60"
              >
                {actionLoading ? "Updating..." : "Move to pending"}
              </button>
            ) : null}

            {details.warden.kycStatus === "pending" ? (
              <>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => void handleDecision("approved")}
                  className="focus-ring rounded-lg border border-[#4a7f4f] bg-[#3f6a47] px-4 py-2 text-sm text-white transition hover:bg-[#33553a] disabled:opacity-60"
                >
                  {actionLoading ? "Saving..." : "Approve"}
                </button>
                <input
                  type="text"
                  value={rejectionReason}
                  onChange={(event) => setRejectionReason(event.target.value)}
                  placeholder="Rejection reason"
                  className="focus-ring h-10 min-w-[240px] rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-3 text-sm text-[#261f16]"
                />
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => void handleDecision("rejected")}
                  className="focus-ring rounded-lg border border-[#b45c4b] bg-[#a24735] px-4 py-2 text-sm text-white transition hover:bg-[#833829] disabled:opacity-60"
                >
                  {actionLoading ? "Saving..." : "Reject"}
                </button>
              </>
            ) : null}
          </div>
        </article>
      </div>
    </main>
  );
}
