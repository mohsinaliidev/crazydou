export type ExecutionStatus =
  | "idle"
  | "queued"
  | "running"
  | "success"
  | "warning"
  | "error"
  | "waiting"
  | "waiting_approval"
  | "skipped"
  | "cancelled";

export interface NodeExecutionState {
  nodeId: string;
  status: ExecutionStatus;
  startedAt?: string;
  finishedAt?: string;
  durationMs?: number;
  message?: string;
}

export interface RunRecord {
  id: string;
  workflowId: string;
  workflowName: string;
  status: ExecutionStatus;
  trigger: string;
  owner: string;
  startedAt: string;
  durationMs?: number;
  nodeStates: NodeExecutionState[];
}
