import Link from "next/link";
import type { ReactNode } from "react";

export function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center px-5 py-12 sm:px-8">
      <section className="fade-up grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#d4c6ad] bg-[#fff9f0] shadow-[0_0_0_1px_rgba(62,47,27,0.06),0_40px_100px_rgba(74,54,29,0.12)] lg:grid-cols-[1.15fr_1fr]">
        <aside className="relative hidden border-r border-[#d8c9ae] bg-[#f7efdf] px-10 py-12 lg:block">
          <div className="absolute -left-20 top-16 h-52 w-52 rounded-full bg-[#d4bc9555] blur-2xl" />
          <div className="absolute right-[-5rem] top-[-4rem] h-56 w-56 rounded-full bg-[#c9ad8655] blur-2xl" />

          <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#8b7554]">Orbya</p>
          <h1 className="mt-6 max-w-xs font-serif text-4xl leading-[1.05] tracking-tight text-[#261f16]">
            Curated travel, one intelligent checkout.
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-[#5e4e36]">
            Verified trip agents build complete experiences so travelers can stop juggling fragmented bookings.
          </p>

          <div className="mt-10 space-y-4 text-sm text-[#4f412f]">
            <p className="rounded-xl border border-[#d4c6ad] bg-[#fff9f0] px-4 py-3">
              Reliable session handling with Convex-backed auth.
            </p>
            <p className="rounded-xl border border-[#d4c6ad] bg-[#fff9f0] px-4 py-3">
              Role-ready user model for traveler, agent, and admin flows.
            </p>
          </div>
        </aside>

        <div className="fade-up-delay px-6 py-8 sm:px-10 sm:py-12">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-sm text-[#6b583d] transition-colors hover:text-[#2f2617]">
              Back to home
            </Link>
            <span className="rounded-full border border-[#d2c2a7] bg-[#f0e3cf] px-3 py-1 text-xs text-[#5e4e36]">
              Phase 1
            </span>
          </div>

          <header className="mt-7">
            <h2 className="text-3xl font-semibold leading-tight text-[#261f16]">{title}</h2>
            <p className="mt-2 text-sm leading-7 text-[#5e4e36]">{subtitle}</p>
          </header>

          <div className="mt-7">{children}</div>

          <div className="mt-7 border-t border-[#d8c9ae] pt-5 text-sm text-[#6b583d]">{footer}</div>
        </div>
      </section>
    </main>
  );
}
