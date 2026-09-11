import type { ModelConnection } from "@/types";

export const MODELS: ModelConnection[] = [
  {
    id: "crazydou-local-70b",
    name: "Crazydou Local 70B",
    provider: "crazydou_local",
    capabilities: ["text", "tool_calling"],
    status: "mock",
    latencyMs: 420,
    costPer1kTokens: 0,
  },
  {
    id: "ollama-llama3",
    name: "Llama 3 (Ollama)",
    provider: "ollama",
    capabilities: ["text"],
    status: "not_configured",
  },
  {
    id: "claude-sonnet-5",
    name: "Claude Sonnet 5",
    provider: "anthropic",
    capabilities: ["text", "vision", "tool_calling"],
    status: "mock",
    latencyMs: 680,
    costPer1kTokens: 0.003,
  },
  {
    id: "gpt-5",
    name: "GPT-5",
    provider: "openai",
    capabilities: ["text", "vision", "tool_calling"],
    status: "not_configured",
  },
  {
    id: "gemini-3",
    name: "Gemini 3",
    provider: "google",
    capabilities: ["text", "vision"],
    status: "not_configured",
  },
  {
    id: "hf-embeddings",
    name: "BGE Embeddings",
    provider: "huggingface",
    capabilities: ["embedding"],
    status: "not_configured",
  },
  {
    id: "cf-ai-gateway",
    name: "Cloudflare AI Gateway",
    provider: "cloudflare_ai_gateway",
    capabilities: ["text"],
    status: "not_configured",
  },
];
