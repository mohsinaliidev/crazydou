import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Jobs" };

export default function AdminJobsPage() {
  return <AdminComingSoon title="Jobs" description="Background jobs and their status." />;
}
