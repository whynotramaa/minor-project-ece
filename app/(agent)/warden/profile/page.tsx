import { AgentProfileForm } from "./warden-profile-form";
import { requireRole } from "@/lib/session-guard";

export default async function AgentProfilePage() {
  await requireRole("/warden/profile", ["warden"]);
  return <AgentProfileForm />;
}
