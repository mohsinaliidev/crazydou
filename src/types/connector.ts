export type ConnectorCategory =
  | "general"
  | "ai"
  | "seo"
  | "marketing"
  | "social"
  | "china"
  | "developer"
  | "productivity"
  | "data"
  | "commerce"
  | "communication"
  | "media";

export type ConnectorStatus =
  | "available"
  | "mock"
  | "requires_config"
  | "coming_soon";

export type AuthType = "oauth2" | "api_key" | "basic" | "none";

export interface AuthDefinition {
  type: AuthType;
  description?: string;
}

export interface TriggerDefinition {
  id: string;
  name: string;
  description: string;
}

export interface ActionDefinition {
  id: string;
  name: string;
  description: string;
}

export interface ConnectorManifest {
  id: string;
  name: string;
  description: string;
  category: ConnectorCategory;
  icon: string;
  auth: AuthDefinition;
  triggers: TriggerDefinition[];
  actions: ActionDefinition[];
  capabilities: string[];
  status: ConnectorStatus;
}
