import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Organizations" };

export default function AdminOrganizationsPage() {
  return <AdminComingSoon title="Organizations" description="All organizations on the platform." />;
}
