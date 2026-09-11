import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Models" };

export default function AdminModelsPage() {
  return <AdminComingSoon title="Models" description="Model providers configured platform-wide." />;
}
