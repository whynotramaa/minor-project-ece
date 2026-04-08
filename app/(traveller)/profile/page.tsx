import { TravellerProfileForm } from "./student-profile-form";
import { requireRole } from "@/lib/session-guard";

export default async function TravellerProfilePage() {
  await requireRole("/profile", ["student"]);
  return <TravellerProfileForm />;
}
