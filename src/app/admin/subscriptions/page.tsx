import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Subscriptions" };

export default function AdminSubscriptionsPage() {
  return <AdminComingSoon title="Subscriptions" description="Active subscriptions and billing state." />;
}
