import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Marketing AI" };

export default function MarketingAiPage() {
  return <MarketingWorkbench view="assistant" />;
}
