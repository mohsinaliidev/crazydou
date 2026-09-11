import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Usage" };

export default function AdminUsagePage() {
  return <AdminComingSoon title="Usage" description="Platform-wide model and execution usage." />;
}
