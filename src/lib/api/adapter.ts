import type {
  Agent,
  ConnectionRecord,
  ConnectorManifest,
  ModelConnection,
  NodeDefinition,
  RunRecord,
  WorkflowRecord,
  WorkflowSummary,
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

  listAgents(): Promise<Agent[]>;
  listModels(): Promise<ModelConnection[]>;
  listConnectors(): Promise<ConnectorManifest[]>;
  listConnections(): Promise<ConnectionRecord[]>;
  listRuns(): Promise<RunRecord[]>;
  getRun(id: string): Promise<RunRecord | null>;

  composeFlow(prompt: string): Promise<ComposedFlowResult>;
}
