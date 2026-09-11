import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Developer Studio" };

export default function DeveloperStudioPage() {
  return (
    <ComingSoonPage
      title="Developer Studio"
      description="Repositories, branches, pull requests, environments, and deployments — with a GitHub-style workspace, not a copy of the SEO/Marketing layout."
    />
  );
}
