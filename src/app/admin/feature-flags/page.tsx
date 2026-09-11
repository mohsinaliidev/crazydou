import type { Metadata } from "next";
import { AdminComingSoon } from "@/components/shared/admin-coming-soon";

export const metadata: Metadata = { title: "Admin · Feature Flags" };

export default function AdminFeatureFlagsPage() {
  return <AdminComingSoon title="Feature Flags" description="Platform feature flag rollout." />;
}
