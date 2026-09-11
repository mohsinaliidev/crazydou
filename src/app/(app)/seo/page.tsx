import type { Metadata } from "next";
import { SeoStudio } from "@/features/seo/components/seo-studio";

export const metadata: Metadata = { title: "SEO Studio" };

export default function SeoStudioPage() {
  return <SeoStudio />;
}
