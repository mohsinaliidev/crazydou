import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Competitor Intelligence" };

export default function CompetitorsPage() {
  return <MarketingWorkbench view="competitors" />;
}
