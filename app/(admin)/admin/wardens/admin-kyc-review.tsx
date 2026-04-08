"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { LogoutButton } from "@/components/auth/logout-button";
import { api } from "@/convex/_generated/api";

type QueueFilter = "all" | "draft" | "submitted" | "pending" | "approved" | "rejected";
type ApplicantRoleFilter = "all" | "student" | "warden";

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

export function AdminKycReview() {
  const [statusFilter, setStatusFilter] = useState<QueueFilter>("all");
  const [roleFilter, setRoleFilter] = useState<ApplicantRoleFilter>("all");

  const queue = useQuery(api.kyc.listAdminKycQueue, {
    statusFilter,
    limit: 120,
  });

  const filteredQueue = useMemo(() => {
    if (!queue) {
      return [];
    }

    if (roleFilter === "all") {
      return queue;
    }

    return queue.filter((item) => item.applicantRole === roleFilter);
  }, [queue, roleFilter]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_8%_0%,#d4bc9570_0%,transparent_35%),radial-gradient(circle_at_90%_4%,#d7c2a270_0%,transparent_42%),linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1280px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-6 shadow-[0_24px_70px_-48px_rgba(39,28,14,0.55)] sm:px-8 sm:py-7 lg:px-10">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#6a573b]">Admin verification desk</p>
            <p className="mt-2 font-serif text-3xl text-[#2a2218]">Universal KYC register</p>
            <p className="mt-2 text-sm text-[#65523a]">
              Review every student and warden verification request in one table, then open complete letters via See More.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/"
              className="focus-ring rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
            >
              Back to home
            </Link>
            <LogoutButton />
          </div>
        </header>

        <section className="mt-6 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRoleFilter("all")}
                className={`focus-ring rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition ${roleFilter === "all"
                  ? "border-[#2f2617] bg-[#2f2617] text-white"
                  : "border-[#d4c6ad] bg-[#fffbf3] text-[#5f4d33] hover:bg-[#f6ebd8]"
                  }`}
              >
                All roles
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter("student")}
                className={`focus-ring rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition ${roleFilter === "student"
                  ? "border-[#2f2617] bg-[#2f2617] text-white"
                  : "border-[#d4c6ad] bg-[#fffbf3] text-[#5f4d33] hover:bg-[#f6ebd8]"
                  }`}
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => setRoleFilter("warden")}
                className={`focus-ring rounded-lg border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition ${roleFilter === "warden"
                  ? "border-[#2f2617] bg-[#2f2617] text-white"
                  : "border-[#d4c6ad] bg-[#fffbf3] text-[#5f4d33] hover:bg-[#f6ebd8]"
                  }`}
              >
                Warden
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs uppercase tracking-[0.1em] text-[#6f5b3e]">
              Status
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value as QueueFilter)}
                className="focus-ring h-9 rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-2 text-xs text-[#2f2617]"
              >
                <option value="all">All</option>
                <option value="draft">Draft</option>
                <option value="submitted">Submitted</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </label>
          </div>

          <div className="mt-4 overflow-x-auto">
            {queue === undefined ? (
              <p className="text-sm text-[#65523a]">Loading queue...</p>
            ) : filteredQueue.length === 0 ? (
              <p className="text-sm text-[#65523a]">No applicants found for this filter.</p>
            ) : (
              <table className="min-w-full border-separate border-spacing-y-2 text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-[0.1em] text-[#6f5b3e]">
                    <th className="px-3 py-2">Applicant</th>
                    <th className="px-3 py-2">Role</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Documents</th>
                    <th className="px-3 py-2">Submitted</th>
                    <th className="px-3 py-2">Updated</th>
                    <th className="px-3 py-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredQueue.map((item) => (
                    <tr key={item.agentId} className="rounded-xl border border-[#ddcfb7] bg-[#fffbf3] text-[#2f2617]">
                      <td className="rounded-l-xl px-3 py-3 align-top">
                        <p className="font-semibold">{item.fullName}</p>
                        <p className="mt-1 text-xs text-[#6f5b3e]">{item.email || "No email"}</p>
                        <p className="mt-1 text-xs text-[#6f5b3e]">{item.agencyName || "No hostel/agency name"}</p>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <span className="rounded-full border border-[#d7c8ad] bg-[#f8efdf] px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4f3a1f]">
                          {item.applicantRole}
                        </span>
                      </td>
                      <td className="px-3 py-3 align-top">
                        <span
                          className={`rounded-full border px-2 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] ${getStatusBadgeClass(item.kycStatus)}`}
                        >
                          {item.kycStatus}
                        </span>
                      </td>
                      <td className="px-3 py-3 align-top text-xs text-[#5f4d33]">
                        {item.documentCount} uploaded
                        <br />
                        {item.requiredDocsComplete ? "Required set complete" : "Required set missing"}
                      </td>
                      <td className="px-3 py-3 align-top text-xs text-[#5f4d33]">{formatDate(item.submittedAt)}</td>
                      <td className="px-3 py-3 align-top text-xs text-[#5f4d33]">{formatDate(item.updatedAt)}</td>
                      <td className="rounded-r-xl px-3 py-3 align-top">
                        <Link
                          href={`/admin/wardens/${item.agentId}`}
                          className="focus-ring button-white-text inline-flex rounded-lg border border-[#2f2617] bg-[#2f2617] px-3 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-white transition hover:bg-[#17120c]"
                        >
                          See more
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        <p className="mt-4 text-xs text-[#7a6648]">
          Tip: Open any record with See More to review full profile details in letter format and take approval actions.
        </p>
      </div>
    </main>
  );
}
