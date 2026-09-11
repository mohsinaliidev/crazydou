import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Executions" };

export default function AdminExecutionsPage() {
  return <AdminComingSoon title="Executions" description="Platform-wide workflow executions." />;
}
