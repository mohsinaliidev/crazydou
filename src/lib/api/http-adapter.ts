import type { CrazydouApiAdapter } from "./adapter";
import { agentService } from "@/services/agent.service";
import { workflowService } from "@/services/workflow.service";
import { apiRequest } from "@/services/api-client";
import type {
  Agent,
  ConnectionRecord,
  EnvironmentRecord,
  EnvironmentVariable,
  MarketingWorkspace,
  NotificationRecord,
  TeamMember,
  TeamRole,
  WorkflowRecord,
  WorkflowVersionRecord,
} from "@/types";

export const httpAdapter: CrazydouApiAdapter = {
  listNodeDefinitions: () => apiRequest("/catalog/node-definitions"),
  listWorkflows: () => workflowService.list(),
  getWorkflow: (id) => workflowService.get(id),
  createWorkflow: (name) => workflowService.create(name),
  saveWorkflow: (workflow) => workflowService.save(workflow),
  runWorkflow: (id) => workflowService.run(id),
  duplicateWorkflow: (id) => workflowService.duplicate(id),
  archiveWorkflow: (id) => workflowService.archive(id),
  deleteWorkflow: (id) => workflowService.delete(id),
  listWorkflowVersions: (id) => workflowService.versions(id) as Promise<WorkflowVersionRecord[]>,
  restoreWorkflowVersion: (id, version) => workflowService.restoreVersion(id, version),

  listAgents: () => agentService.list(),
  getAgent: (id) => agentService.get(id),
  createAgent: () => agentService.create(),
  updateAgent: (agent: Agent) => agentService.update(agent),
  sendAgentTestMessage: (agentId, message) => agentService.execute(agentId, message),

  listModels: () => apiRequest("/catalog/models"),
  listConnectors: () => apiRequest("/catalog/connectors"),
  listConnections: () => apiRequest<ConnectionRecord[]>("/connections"),
  testConnection: (id) => apiRequest<ConnectionRecord>(`/connections/${id}/test`, { method: "POST" }),
  reconnectConnection: (id) => apiRequest<ConnectionRecord>(`/connections/${id}/reconnect`, { method: "POST" }),
  deleteConnection: (id) => apiRequest<void>(`/connections/${id}`, { method: "DELETE" }),

  listRuns: () => apiRequest("/runs"),
  getRun: (id) => apiRequest(`/runs/${id}`),

  listTeamMembers: () => apiRequest<TeamMember[]>("/team"),
  inviteTeamMember: (email: string, role: TeamRole) => apiRequest<TeamMember>("/team/invite", { method: "POST", body: JSON.stringify({ email, role }) }),
  updateTeamMemberRole: (id: string, role: TeamRole) => apiRequest<TeamMember>(`/team/${id}`, { method: "PATCH", body: JSON.stringify({ role }) }),
  removeTeamMember: (id: string) => apiRequest<void>(`/team/${id}`, { method: "DELETE" }),

  listEnvironments: () => apiRequest<EnvironmentRecord[]>("/environments"),
  upsertEnvironmentVariable: (envId: string, variable: EnvironmentVariable) =>
    apiRequest<EnvironmentRecord>(`/environments/${envId}/variables`, { method: "PUT", body: JSON.stringify(variable) }),
  deleteEnvironmentVariable: (envId: string, key: string) => apiRequest<EnvironmentRecord>(`/environments/${envId}/variables/${key}`, { method: "DELETE" }),

  listTemplates: () => apiRequest("/templates"),
  installTemplate: (id) => apiRequest<WorkflowRecord>(`/templates/${id}/install`, { method: "POST" }),

  listNotifications: () => apiRequest<NotificationRecord[]>("/notifications"),
  markNotificationRead: (id) => apiRequest<void>(`/notifications/${id}/read`, { method: "POST" }),

  sendAssistantMessage: (message) => apiRequest("/marketing/assistant", { method: "POST", body: JSON.stringify({ message }) }),
  composeFlow: async (prompt) => {
    const workflow = await workflowService.create(prompt.slice(0, 80) || "AI-generated workflow");
    return { workflowId: workflow.id, summary: `Created workflow from prompt: ${prompt}` };
  },
  getMarketingWorkspace: () => apiRequest<MarketingWorkspace>("/marketing/workspace"),
};
