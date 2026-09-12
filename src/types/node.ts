export type NodeCategory =
  | "core"
  | "logic"
  | "ai"
  | "model"
  | "memory"
  | "knowledge"
  | "mcp"
  | "media"
  | "seo"
  | "marketing"
  | "social"
  | "china"
  | "developer"
  | "data"
  | "human";

export type NodeAccent =
  | "neutral"
  | "purple"
  | "indigo"
  | "blue"
  | "cyan"
  | "success"
  | "warning"
  | "danger";

export type NodeVariant = "compact" | "standard" | "agent";

export type NodeExecutionType = "sync" | "async" | "agent" | "approval";

export type FieldType =
  | "text"
  | "textarea"
  | "select"
  | "combobox"
  | "switch"
  | "number"
  | "tags"
  /** Value or {{ expression }} — see FieldEditor's expression-mode toggle. */
  | "expression";

export interface FieldOption {
  value: string;
  label: string;
}

export interface FieldDefinition {
  id: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  description?: string;
  required?: boolean;
  options?: FieldOption[];
  defaultValue?: string | number | boolean | string[];
  /** Which inspector tab this field belongs to. Defaults to "general". */
  tab?: InspectorTabId;
  /** Show inline on the canvas card when the node has room (max 2-3 per node). */
  showOnCard?: boolean;
}

export interface PortDefinition {
  id: string;
  label: string;
  required?: boolean;
}

export interface CredentialRequirement {
  connectorId: string;
  label: string;
  optional?: boolean;
}

export type InspectorTabId =
  | "general"
  | "inputs"
  | "model"
  | "instructions"
  | "tools"
  | "knowledge"
  | "memory"
  | "output"
  | "advanced"
  | "explanation"
  | "logs";

export interface InspectorTab {
  id: InspectorTabId;
  label: string;
}

export interface NodeDefinition {
  id: string;
  version: string;
  name: string;
  description: string;
  category: NodeCategory;
  /** Lucide icon name, resolved via the icon registry. */
  icon: string;
  accent: NodeAccent;
  variant: NodeVariant;
  inputs: PortDefinition[];
  outputs: PortDefinition[];
  fields: FieldDefinition[];
  credentialRequirements?: CredentialRequirement[];
  capabilities?: string[];
  executionType: NodeExecutionType;
  inspectorTabs?: InspectorTab[];
}

/**
 * A node placed on a specific workflow's canvas. Extends
 * `Record<string, unknown>` to satisfy @xyflow/react's `Node<T>` data
 * constraint.
 */
export interface WorkflowNodeData extends Record<string, unknown> {
  definitionId: string;
  label: string;
  values: Record<string, string | number | boolean | string[]>;
  /** Ids of auxiliary dependency nodes (e.g. model/tools) hanging off this node. */
  dependencyIds?: string[];
  /** For a dependency node itself: what role it plays relative to its parent. */
  dependencyRole?: string;
}
