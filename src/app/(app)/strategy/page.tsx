import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Strategy Planner" };

export default function StrategyPage() {
  return <MarketingWorkbench view="strategy" />;
}
