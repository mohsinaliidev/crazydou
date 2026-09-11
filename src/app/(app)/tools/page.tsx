import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Tools" };

export default function ToolsPage() {
  return (
    <ComingSoonPage
      title="Tools"
      description="The ToolDefinition catalog agents can call — generated from connector actions, ready for MCP later."
    />
  );
}
