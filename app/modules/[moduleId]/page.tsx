import Link from "next/link";
import { notFound } from "next/navigation";
import { getHomepageModuleById } from "@/lib/homepage-modules";
import { requireSession } from "@/lib/session-guard";

export default async function ModuleComingSoonPage({
  params,
}: {
  params: Promise<{ moduleId: string }>;
}) {
  const { moduleId } = await params;
  await requireSession(`/modules/${moduleId}`);

  const moduleItem = getHomepageModuleById(moduleId);
  if (!moduleItem) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[860px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-6 py-8 sm:px-8 sm:py-9">
        <header className="rounded-2xl border border-[#d6c8b0] bg-[#fff7ea] px-4 py-3 font-mono text-xs text-[#5e4e36]">
          <p>+----------------------------------+</p>
          <p>| {moduleItem.title} Module</p>
          <p>| Status: Coming Soon</p>
          <p>+----------------------------------+</p>
        </header>

        <section className="mt-6 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-5">
          <p className="text-sm font-semibold text-[#3f3224]">This feature is under progress.</p>
          <p className="mt-2 text-sm text-[#65523a]">{moduleItem.description}</p>

          <div className="mt-4 rounded-xl border border-[#ddcfb7] bg-[#fffbf3] px-4 py-3">
            <p className="text-xs uppercase tracking-[0.1em] text-[#7a6648]">Expected</p>
            <p className="mt-1 text-sm text-[#5f4d33]">{moduleItem.expected}</p>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <Link
              href="/"
              className="focus-ring inline-flex rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
            >
              &lt;- Back to module board
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
