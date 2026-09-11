import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Workspaces" };

export default function AdminWorkspacesPage() {
  return <AdminComingSoon title="Workspaces" description="All workspaces across every organization." />;
}
