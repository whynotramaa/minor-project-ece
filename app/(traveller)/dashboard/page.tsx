import Link from "next/link";
import { LogoutButton } from "@/components/auth/logout-button";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery } from "@/lib/auth-server";
import { requireRole } from "@/lib/session-guard";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  await requireRole("/dashboard", ["student"]);

  const onboardingStatus = await fetchAuthQuery(api.profiles.getMyOnboardingStatus, {});
  if (onboardingStatus.role === "student" && !onboardingStatus.onboardingCompleted) {
    redirect("/onboarding");
  }

  const notifications = await fetchAuthQuery(api.profiles.listMyNotifications, {
    limit: 5,
  });

  const kyc = await fetchAuthQuery(api.kyc.getMyAgentKyc, {});
  const kycStatus = kyc.warden?.kycStatus ?? "draft";

  return (
    <main className="min-h-screen bg-[linear-gradient(180deg,#f4ecdf_0%,#f0e7d8_100%)] px-5 py-7 sm:px-8 lg:px-12">
      <div className="mx-auto w-full max-w-[980px] rounded-3xl border border-[#e5d8c3] bg-[linear-gradient(180deg,#f9f3e8_0%,#f5ecdd_100%)] px-5 py-5 sm:px-8 sm:py-7 lg:px-10 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="font-serif text-3xl text-[#2a2218]">Your dashboard</p>
            <p className="mt-2 text-sm text-[#65523a]">
              Session guard is active. This page is only available while authenticated.
            </p>
          </div>
          <LogoutButton />
        </header>

        <section className="mt-8 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-5">
          <p className="text-sm leading-7 text-[#5e4e36]">
            Your onboarding is complete and your student profile is active. Keep details current to get better
            package matches and smoother checkout.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link
              href="/profile"
              className="focus-ring button-white-text inline-flex rounded-lg border border-[#2f2617] bg-[#2f2617] px-4 py-2 text-sm text-white transition hover:bg-[#17120c]"
            >
              Edit profile
            </Link>
            <Link
              href="/dashboard/kyc"
              className="focus-ring inline-flex rounded-lg border border-[#ccb792] bg-[#fff4e4] px-4 py-2 text-sm text-[#4f3a1f] transition hover:bg-[#f7ead3]"
            >
              Open KYC workflow
            </Link>
            <Link
              href="/"
              className="focus-ring inline-flex rounded-lg border border-[#d4c6ad] bg-[#fffbf3] px-4 py-2 text-sm text-[#2f2617] transition hover:bg-[#f4ead8]"
            >
              Back to home
            </Link>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-5">
          <p className="text-sm font-medium text-[#3f3224]">KYC checkpoint</p>
          <p className="mt-2 text-sm text-[#65523a]">Current KYC status: {kycStatus}.</p>
          <p className="mt-2 text-sm text-[#65523a]">
            Complete identity verification to unlock full student trust signals for bookings and support.
          </p>
          <Link
            href="/dashboard/kyc"
            className="focus-ring button-white-text mt-4 inline-flex rounded-lg border border-[#2f2617] bg-[#2f2617] px-4 py-2 text-sm text-white transition hover:bg-[#17120c]"
          >
            Continue KYC
          </Link>
        </section>

        <section className="mt-5 rounded-2xl border border-[#d8c9ae] bg-[#fff9f0] p-5">
          <p className="text-sm font-medium text-[#3f3224]">Notifications</p>
          {notifications.length === 0 ? (
            <p className="mt-2 text-sm text-[#65523a]">No onboarding notifications yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {notifications.map((notification) => (
                <li key={notification._id} className="rounded-xl border border-[#ddcfb7] bg-[#fffbf3] px-3 py-2">
                  <p className="text-sm font-medium text-[#2f2617]">{notification.title}</p>
                  <p className="mt-1 text-sm text-[#65523a]">{notification.message}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
