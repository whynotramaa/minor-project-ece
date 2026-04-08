import type { ReactNode } from "react";
import { requireRole } from "@/lib/session-guard";

export default async function AgentLayout({ children }: { children: ReactNode }) {
  await requireRole("/warden", ["warden"]);
  return <>{children}</>;
}
