import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Caption Generator" };

export default function CaptionGeneratorPage() {
  return <MarketingWorkbench view="captions" />;
}
