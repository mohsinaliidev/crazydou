import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "AI Content Creator" };

export default function SocialCreatorPage() {
  return <MarketingWorkbench view="creator" />;
}
