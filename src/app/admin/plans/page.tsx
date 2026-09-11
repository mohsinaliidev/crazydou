import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Plans" };

export default function AdminPlansPage() {
  return <AdminComingSoon title="Plans" description="Pricing plans and their limits." />;
}
