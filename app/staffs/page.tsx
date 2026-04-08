import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { requireRole } from "@/lib/session-guard";

export default async function StaffsPage() {
  await requireRole("/staffs", ["staffs"]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="font-serif text-3xl text-[#2a2218]">Staffs workspace</p>
            <p className="mt-2 text-sm text-[#65523a]">
              Staff accounts are active with KYC skipped for now, as requested.
            </p>
          </div>
          <LogoutButton />
        </header>

        <section className="mt-6 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-5">
          <p className="text-sm leading-7 text-[#5e4e36]">
            This area is reserved for staff workflows and operational tools. You can onboard staff users directly from
            registration and land here immediately.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/"
              className="focus-ring inline-flex rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
            >
              Back to home
            </Link>
            <Link
              href="/admin/wardens"
              className="focus-ring inline-flex rounded-lg border border-[#ccb792] bg-[#fff4e4] px-4 py-2 text-sm text-[#4f3a1f] transition hover:bg-[#f7ead3]"
            >
              View KYC table
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
