import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Social Studio" };

export default function SocialStudioPage() {
  return <MarketingWorkbench view="social" />;
}
