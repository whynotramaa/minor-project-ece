import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery } from "@/lib/auth-server";
import { requireRole } from "@/lib/session-guard";
import { TravellerOnboardingForm } from "./student-onboarding-form";

export default async function TravellerOnboardingPage() {
  await requireRole("/onboarding", ["student"]);

  const onboardingStatus = await fetchAuthQuery(api.profiles.getMyOnboardingStatus, {});
  if (onboardingStatus.role === "student" && onboardingStatus.onboardingCompleted) {
    redirect("/dashboard");
  }

  return <TravellerOnboardingForm />;
}
