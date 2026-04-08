import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery } from "@/lib/auth-server";
import { requireRole } from "@/lib/session-guard";
import { WardenOnboardingForm } from "./warden-onboarding-form";

export default async function WardenOnboardingPage() {
  await requireRole("/warden/onboarding", ["warden"]);

  const onboardingStatus = await fetchAuthQuery(api.profiles.getMyOnboardingStatus, {});
  if (onboardingStatus.role === "warden" && onboardingStatus.onboardingCompleted) {
    redirect("/warden");
  }

  return <WardenOnboardingForm />;
}
