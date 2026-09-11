import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Expert Help" };

export default function ExpertsPage() {
  return (
    <ComingSoonPage
      title="Expert Help"
      description="Optional paid human support — SEO strategy, automation setup, campaign setup, China market setup, and custom agent development."
    />
  );
}
