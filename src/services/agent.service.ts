import type { Agent } from "@/types";
import { apiRequest } from "./api-client";

export const agentService = {
  list: () => apiRequest<Agent[]>("/agents"),
  get: (id: string) => apiRequest<Agent | null>(`/agents/${id}`),
  create: () => apiRequest<Agent>("/agents", { method: "POST" }),
  update: (agent: Agent) => apiRequest<Agent>(`/agents/${agent.id}`, { method: "PUT", body: JSON.stringify(agent) }),
  execute: (agentId: string, message: string) => apiRequest<{ reply: string }>(`/agents/${agentId}/execute`, { method: "POST", body: JSON.stringify({ message }) }),
  history: (agentId: string) => apiRequest(`/agents/${agentId}/history`),
};
