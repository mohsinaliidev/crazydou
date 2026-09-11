import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · System Health" };

export default function AdminSystemHealthPage() {
  return <AdminComingSoon title="System Health" description="Infrastructure and service health." />;
}
