import type { Metadata } from "next";
import { SocialStudio } from "@/features/social/components/social-studio";

export const metadata: Metadata = { title: "Social Studio" };

export default function SocialStudioPage() {
  return <SocialStudio />;
}
