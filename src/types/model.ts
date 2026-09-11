export type ModelProvider =
  | "crazydou_local"
  | "ollama"
  | "openai"
  | "anthropic"
  | "google"
  | "huggingface"
  | "cloudflare_ai_gateway"
  | "custom";

export type ModelCapability =
  | "text"
  | "vision"
  | "audio"
  | "embedding"
  | "tool_calling";

export type ModelStatus = "connected" | "mock" | "not_configured" | "error";

export interface ModelConnection {
  id: string;
  name: string;
  provider: ModelProvider;
  capabilities: ModelCapability[];
  status: ModelStatus;
  latencyMs?: number;
  costPer1kTokens?: number;
}
