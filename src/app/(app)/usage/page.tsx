import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Usage" };

export default function UsagePage() {
  return (
    <ComingSoonPage
      title="Usage"
      description="Model usage, run consumption, and plan limits for this workspace."
    />
  );
}
