import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Marketing Studio" };

export default function MarketingStudioPage() {
  return <MarketingWorkbench view="marketing" />;
}
