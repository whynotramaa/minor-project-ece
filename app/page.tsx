import Link from "next/link";
import Image from "next/image";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery, getToken } from "@/lib/auth-server";
import { getRoleHomePath, type AppRole } from "@/lib/roles";
import { getHomepageBoardRows } from "@/lib/homepage-modules";

export default async function Home() {
  const token = await getToken();
  const isLoggedIn = Boolean(token);
  let role: AppRole | null = null;

  if (isLoggedIn) {
    const profile = await fetchAuthQuery(api.users.getMyProfile, {});
    role = profile?.role ?? null;
  }

  const roleHomePath = role ? getRoleHomePath(role) : "/dashboard";
  const rolePrimaryLabel =
    role === "admin"
      ? "Admin panel"
      : role === "warden"
        ? "Warden hub"
        : role === "staffs"
          ? "Staffs panel"
          : "My trips";
  const boardRows = getHomepageBoardRows(4, 3);

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[1160px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        <header className="flex items-center justify-between">
          <p className="font-serif text-[1.75rem] leading-none tracking-[-0.02em] text-[#2a2218]">orbya</p>

          <div className="ml-auto flex items-center gap-5 md:gap-6">
            <nav className="hidden items-center gap-4 text-xs font-medium tracking-[0.01em] text-[#78664d] md:flex">
              {isLoggedIn ? (
                <>
                  {role === "student" ? (
                    <>
                      <Link href="/dashboard" className="transition hover:opacity-70">
                        Workflow
                      </Link>
                      <Link href="/profile" className="transition hover:opacity-70">
                        Profile
                      </Link>
                    </>
                  ) : (
                    <Link href={roleHomePath} className="transition hover:opacity-70">
                      Workspace
                    </Link>
                  )}
                  <Link href="/" className="transition hover:opacity-70">
                    Support
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/" className="transition hover:opacity-70">
                    About
                  </Link>
                  <Link href="/explore" className="transition hover:opacity-70">
                    Product
                  </Link>
                  <Link href="/" className="transition hover:opacity-70">
                    Contact
                  </Link>
                </>
              )}
            </nav>

            <Link
              href={isLoggedIn ? roleHomePath : "/register"}
              className="focus-ring rounded-lg bg-[#2a2014] px-4 py-2 text-xs font-medium button-white-text shadow-[inset_0_-1px_0_rgba(0,0,0,0.2),0_2px_8px_rgba(42,32,20,0.14)] transition hover:bg-[#241b11]"
            >
              {isLoggedIn ? rolePrimaryLabel : "Get started"}
            </Link>
          </div>
        </header>

        {isLoggedIn ? (
          <section className="mt-12 sm:mt-14">
            <div className="mx-auto max-w-[1160px] rounded-[22px] border border-[#e4ddd1] bg-[#f5f3ee] px-6 py-10 shadow-[0_12px_32px_-26px_rgba(30,24,17,0.45)] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
              <header className="mx-auto max-w-[700px] text-center">
                <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-[#85735b]">Hostel workflow board</p>
                <h1 className="mt-4 text-[2.05rem] font-semibold leading-[1.1] tracking-[-0.02em] text-[#261f16] sm:text-[2.45rem]">
                  Operate every core module from one calm and structured board.
                </h1>
                <p className="mx-auto mt-4 max-w-[640px] text-sm leading-7 text-[#726252] sm:text-[15px]">
                  Three rows. Four cards per row. Each card is clickable and opens a coming-soon module workspace.
                </p>
              </header>

              <div className="mt-10 space-y-6">
                {boardRows.map((row, rowIndex) => (
                  <div key={`row-${rowIndex + 1}`} className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                    {row.map((moduleItem, columnIndex) => {
                      const cardNumber = rowIndex * 4 + columnIndex + 1;
                      return (
                        <Link
                          key={moduleItem.id}
                          href={`/modules/${moduleItem.id}`}
                          className="focus-ring group relative block"
                        >
                          <span className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-2xl border border-[#ddd4c5] bg-[#ece5d7] transition duration-200 group-hover:translate-x-1 group-hover:translate-y-1" />
                          <article className="relative flex min-h-[240px] flex-col rounded-2xl border border-[#e4ddd1] bg-[#fbfaf7] p-5 transition duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-[#cabfaa]">
                            <div className="flex items-center justify-between">
                              <span className="inline-flex w-fit rounded-full bg-[#ebe5db] px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.08em] text-[#5f5140]">
                                #{cardNumber.toString().padStart(2, "0")}
                              </span>
                              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#99886f]">
                                +---+
                              </span>
                            </div>

                            <h2 className="mt-4 text-lg font-semibold leading-6 text-[#2b2318]">{moduleItem.title}</h2>
                            <p className="mt-2 text-sm leading-7 text-[#6f5f4d]">{moduleItem.description}</p>

                            <div className="mt-4 rounded-lg border border-[#e5ddd0] bg-[#f6f1e8] px-3 py-2 font-mono text-[10px] leading-4 text-[#8f7d64]">
                              <p>+------------------+</p>
                              <p>| {moduleItem.title.slice(0, 14).padEnd(14, " ")} |</p>
                              <p>| status: preview  |</p>
                              <p>+------------------+</p>
                            </div>

                            <span className="mt-auto pt-4 text-sm font-medium text-[#3b2e1f] transition group-hover:text-[#1d150d]">
                              Open module -&gt;
                            </span>
                          </article>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="relative mx-auto mt-20 max-w-4xl text-center sm:mt-24">
              <div className="pointer-events-none absolute left-1/2 top-8 h-56 w-[30rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(219,197,162,0.42)_0%,rgba(219,197,162,0)_72%)]" />

              <p className="relative text-[0.67rem] font-medium uppercase tracking-[0.08em] text-[#937d5d]">
                Trusted by modern travel teams
              </p>
              <h1 className="relative mx-auto mt-5 max-w-[17ch] font-serif text-5xl font-normal leading-[1.1] tracking-[-0.018em] text-[#261f16] sm:text-6xl">
                Complete Journeys for Modern Students.
                <br />
                Curated with Editorial Precision.
              </h1>
              <p className="relative mx-auto mt-6 max-w-xl text-base leading-8 text-[#78664d] sm:text-lg">
                Orbya brings flights, stays, local movement, and handpicked experiences into one calm and reliable booking flow.
              </p>

              <div className="relative mt-12 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link
                  href="/explore"
                  className="focus-ring button-white-text inline-flex min-w-40 items-center justify-center rounded-xl bg-[#2a2014] px-6 py-3 text-sm font-medium text-[#f3e8d6] shadow-[inset_0_-1px_0_rgba(0,0,0,0.22),0_3px_10px_rgba(42,32,20,0.16)] transition hover:bg-[#241b11]"
                >
                  Explore trips
                </Link>
                <Link
                  href="/login"
                  className="focus-ring inline-flex min-w-40 items-center justify-center rounded-xl border border-[#eadfce] bg-[#f7f0e2] px-6 py-3 text-sm text-[#564634] transition hover:bg-[#f1e8d6]"
                >
                  Sign in
                </Link>
              </div>

              <div className="relative mt-6 inline-flex items-center justify-center gap-2 rounded-full border border-[#e2d4bf] bg-[#f4ebdc] px-3 py-1.5 text-[0.72rem] text-[#725d40]">
                <div className="flex -space-x-1.5">
                  <Image
                    src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=60"
                    alt="Student"
                    width={24}
                    height={24}
                    sizes="24px"
                    className="h-6 w-6 rounded-full border border-[#f4ebdc] object-cover"
                  />
                  <Image
                    src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=80&q=60"
                    alt="Student"
                    width={24}
                    height={24}
                    sizes="24px"
                    className="h-6 w-6 rounded-full border border-[#f4ebdc] object-cover"
                  />
                  <Image
                    src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=80&q=60"
                    alt="Student"
                    width={24}
                    height={24}
                    sizes="24px"
                    className="h-6 w-6 rounded-full border border-[#f4ebdc] object-cover"
                  />
                </div>
                <span>Rated 4.9/5 from 500+ verified students</span>
              </div>
            </section>

            <section className="mt-18 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Image
                src="https://images.unsplash.com/photo-1472396961693-142e6e269027?auto=format&fit=crop&w=900&q=60"
                alt="Mountain escape"
                width={900}
                height={600}
                sizes="(max-width: 640px) 50vw, 25vw"
                className="h-28 w-full rounded-[22px] object-cover saturate-75 transition duration-500 hover:scale-[1.01] sm:h-34"
              />
              <Image
                src="https://images.unsplash.com/photo-1527631746610-bca00a040d60?auto=format&fit=crop&w=900&q=60"
                alt="City stay"
                width={900}
                height={600}
                sizes="(max-width: 640px) 50vw, 25vw"
                className="h-28 w-full rounded-[22px] object-cover saturate-75 transition duration-500 hover:scale-[1.01] sm:h-40"
              />
              <Image
                src="https://images.unsplash.com/photo-1503220317375-aaad61436b1b?auto=format&fit=crop&w=900&q=60"
                alt="Couple travel"
                width={900}
                height={600}
                sizes="(max-width: 640px) 50vw, 25vw"
                className="h-28 w-full rounded-[22px] object-cover saturate-75 transition duration-500 hover:scale-[1.01] sm:h-40"
              />
              <Image
                src="https://images.unsplash.com/photo-1530521954074-e64f6810b32d?auto=format&fit=crop&w=900&q=60"
                alt="Boutique hospitality"
                width={900}
                height={600}
                sizes="(max-width: 640px) 50vw, 25vw"
                className="h-28 w-full rounded-[22px] object-cover saturate-75 transition duration-500 hover:scale-[1.01] sm:h-34"
              />
            </section>

            <section className="mt-20 text-center sm:mt-24">
              <p className="text-xs text-[#7f6948]">Trusted by 500+ growing teams and independent agencies</p>
              <div className="mt-6 grid grid-cols-2 gap-y-4 text-sm text-[#907957] sm:grid-cols-5">
                <span className="opacity-80">Mindfulness</span>
                <span className="opacity-80">Aura</span>
                <span className="opacity-80">Lazarev</span>
                <span className="opacity-80">Delaware</span>
                <span className="opacity-80">Inspire</span>
              </div>
            </section>
          </>
        )}

        <footer className="mt-24 border-t border-[#e5d8c3] pt-7 text-sm text-[#6b583d]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span>Orbya · Curated package marketplace</span>
            <span>Phase 1 live · Auth reliability complete</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
