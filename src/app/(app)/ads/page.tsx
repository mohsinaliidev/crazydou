import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Ads Manager AI" };

export default function AdsPage() {
  return <MarketingWorkbench view="ads" />;
}
