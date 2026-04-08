import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { fetchAuthQuery } from "@/lib/auth-server";
import { requireRole } from "@/lib/session-guard";
import { AgentKycForm } from "./warden-kyc-form";

export default async function AgentKycPage() {
  await requireRole("/warden/kyc", ["warden"]);

  const onboardingStatus = await fetchAuthQuery(api.profiles.getMyOnboardingStatus, {});
  if (onboardingStatus.role === "warden" && !onboardingStatus.onboardingCompleted) {
    redirect("/warden/onboarding");
  }

  return <AgentKycForm />;
}
