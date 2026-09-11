import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Marketing Studio" };

export default function MarketingStudioPage() {
  return (
    <ComingSoonPage
      title="Marketing Studio"
      description="Campaigns, ads, audiences, creatives, and marketing automations for Meta, Google, and LinkedIn."
    />
  );
}
