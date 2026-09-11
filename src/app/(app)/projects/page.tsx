import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Projects" };

export default function ProjectsPage() {
  return (
    <ComingSoonPage
      title="Projects"
      description="The Organization → Workspace → Project → Resources hierarchy that groups automations, agents, and connections."
    />
  );
}
