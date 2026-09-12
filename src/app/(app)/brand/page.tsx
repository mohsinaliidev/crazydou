import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Brand Center" };

export default function BrandPage() {
  return <MarketingWorkbench view="brand" />;
}
