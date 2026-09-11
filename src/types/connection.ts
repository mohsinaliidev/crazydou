export type ConnectionStatus =
  | "connected"
  | "mock"
  | "not_configured"
  | "requires_approval"
  | "error";

export interface ConnectionRecord {
  id: string;
  connectorId: string;
  connectorName: string;
  name: string;
  workspaceId: string;
  status: ConnectionStatus;
  capabilities: string[];
  updatedAt: string;
}
