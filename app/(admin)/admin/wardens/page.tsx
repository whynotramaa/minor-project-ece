import { requireRole } from "@/lib/session-guard";
import { AdminKycReview } from "./admin-kyc-review";

export default async function AdminAgentsKycPage() {
  await requireRole("/admin/wardens", ["admin"]);
  return <AdminKycReview />;
}
