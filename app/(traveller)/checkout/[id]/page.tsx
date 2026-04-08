import Link from "next/link";
import { requireRole } from "@/lib/session-guard";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireRole(`/checkout/${id}`, ["student"]);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        <p className="font-serif text-3xl text-[#2a2218]">Checkout</p>
        <p className="mt-2 text-sm text-[#65523a]">Student-only checkout guard is active for package {id}.</p>

        <div className="mt-6">
          <Link
            href="/explore"
            className="focus-ring inline-flex rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
          >
            Back to explore
          </Link>
        </div>
      </div>
    </main>
  );
}
