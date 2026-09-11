import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Knowledge" };

export default function KnowledgePage() {
  return (
    <ComingSoonPage
      title="Knowledge"
      description="Documents, URLs, and connected sources agents can retrieve from — reusable across every agent and studio."
    />
  );
}
