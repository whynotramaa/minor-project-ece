import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery } from "@/lib/auth-server";
import { requireRole } from "@/lib/session-guard";
import { AgentKycForm } from "@/app/(agent)/warden/kyc/warden-kyc-form";

export default async function StudentKycPage() {
  await requireRole("/dashboard/kyc", ["student"]);

  const onboardingStatus = await fetchAuthQuery(api.profiles.getMyOnboardingStatus, {});
  if (onboardingStatus.role === "student" && !onboardingStatus.onboardingCompleted) {
    redirect("/onboarding");
  }

  return <AgentKycForm />;
}
