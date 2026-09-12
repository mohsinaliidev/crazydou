import type { Metadata } from "next";
import { TemplatesMarketplace } from "@/features/templates/components/templates-marketplace";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return <TemplatesMarketplace />;
}
