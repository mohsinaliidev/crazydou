export type AgentStatus = "ready" | "draft" | "disabled";

export interface Agent {
  id: string;
  name: string;
  role: string;
  description: string;
  primaryModel: string;
  fallbackModel?: string;
  temperature: number;
  systemInstructions: string;
  tools: string[];
  knowledge: string[];
  memory: "none" | "session" | "project";
  status: AgentStatus;
  recentActivity?: string;
}
