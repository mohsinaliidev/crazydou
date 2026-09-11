import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Audit Logs" };

export default function AdminAuditPage() {
  return <AdminComingSoon title="Audit Logs" description="Security and administrative audit trail." />;
}
