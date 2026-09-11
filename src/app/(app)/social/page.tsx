import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Social Studio" };

export default function SocialStudioPage() {
  return (
    <ComingSoonPage
      title="Social Studio"
      description="Content calendar, accounts, inbox, and analytics across Instagram, LinkedIn, X, and YouTube."
    />
  );
}
