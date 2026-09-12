import type { Metadata } from "next";
import { AgentStudio } from "@/features/agents/components/agent-studio";

export const metadata: Metadata = { title: "Agent Studio" };

export default async function AgentStudioPage({ params }: { params: Promise<{ agentId: string }> }) {
  const { agentId } = await params;
  return <AgentStudio agentId={agentId} />;
}
