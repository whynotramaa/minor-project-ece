import { requireRole } from "@/lib/session-guard";
import { AdminKycDetail } from "./admin-kyc-detail";

export default async function AdminKycDetailPage({
  params,
}: {
  params: Promise<{ agentId: string }>;
}) {
  const { agentId } = await params;
  await requireRole(`/admin/wardens/${agentId}`, ["admin"]);

  return <AdminKycDetail agentId={agentId} />;
}
