import type {
  Agent,
  ConnectionRecord,
  ConnectorManifest,
  EnvironmentRecord,
  EnvironmentVariable,
  MarketingWorkspace,
  ModelConnection,
  NodeDefinition,
  NotificationRecord,
  RunRecord,
  TeamMember,
  TeamRole,
  TemplateRecord,
  WorkflowRecord,
  WorkflowSummary,
  WorkflowVersionRecord,
} from "@/types";

export interface ComposedFlowResult {
  workflowId: string;
  summary: string;
}

/**
 * Everything the UI needs from a backend. Implemented by MockAdapter now
 * and HttpAdapter later — components depend on this interface only, never
 * on mock arrays or fetch calls directly. See skills/frontend-engineering/SKILL.md.
 */
export interface CrazydouApiAdapter {
  listNodeDefinitions(): Promise<NodeDefinition[]>;
  listWorkflows(): Promise<WorkflowSummary[]>;
  getWorkflow(id: string): Promise<WorkflowRecord | null>;
  createWorkflow(name?: string): Promise<WorkflowRecord>;
  saveWorkflow(workflow: WorkflowRecord): Promise<WorkflowRecord>;
  runWorkflow(id: string): Promise<{ runId: string }>;
  duplicateWorkflow(id: string): Promise<WorkflowRecord>;
  archiveWorkflow(id: string): Promise<WorkflowRecord>;
  deleteWorkflow(id: string): Promise<void>;
  listWorkflowVersions(id: string): Promise<WorkflowVersionRecord[]>;
  restoreWorkflowVersion(id: string, version: number): Promise<WorkflowRecord>;

  listAgents(): Promise<Agent[]>;
  getAgent(id: string): Promise<Agent | null>;
  createAgent(): Promise<Agent>;
  updateAgent(agent: Agent): Promise<Agent>;
  sendAgentTestMessage(agentId: string, message: string): Promise<{ reply: string }>;

  listModels(): Promise<ModelConnection[]>;
  listConnectors(): Promise<ConnectorManifest[]>;
  listConnections(): Promise<ConnectionRecord[]>;
  testConnection(id: string): Promise<ConnectionRecord>;
  reconnectConnection(id: string): Promise<ConnectionRecord>;
  deleteConnection(id: string): Promise<void>;

  listRuns(): Promise<RunRecord[]>;
  getRun(id: string): Promise<RunRecord | null>;

  listTeamMembers(): Promise<TeamMember[]>;
  inviteTeamMember(email: string, role: TeamRole): Promise<TeamMember>;
  updateTeamMemberRole(id: string, role: TeamRole): Promise<TeamMember>;
  removeTeamMember(id: string): Promise<void>;

  listEnvironments(): Promise<EnvironmentRecord[]>;
  upsertEnvironmentVariable(envId: string, variable: EnvironmentVariable): Promise<EnvironmentRecord>;
  deleteEnvironmentVariable(envId: string, key: string): Promise<EnvironmentRecord>;

  listTemplates(): Promise<TemplateRecord[]>;
  installTemplate(id: string): Promise<WorkflowRecord>;

  listNotifications(): Promise<NotificationRecord[]>;
  markNotificationRead(id: string): Promise<void>;

  sendAssistantMessage(message: string): Promise<{ reply: string; workflowId?: string }>;

  composeFlow(prompt: string): Promise<ComposedFlowResult>;
  getMarketingWorkspace(): Promise<MarketingWorkspace>;
}
