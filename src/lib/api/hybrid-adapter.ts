import { mockAdapter } from "./mock-adapter";
import type { CrazydouApiAdapter } from "./adapter";

/**
 * Everything except the assistant is still mock (Phase 1, per
 * skills/backend-api/SKILL.md) — this is the one capability with a real
 * backend behind it now (self-hosted Ollama), so it's the one exception.
 * Swap the rest over the same way, one at a time, as each gets a real
 * implementation — never all at once behind a single mode flag.
 */
async function sendAssistantMessage(message: string): Promise<{ reply: string; workflowId?: string }> {
  const res = await fetch("/api/v1/assistant/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message }),
  });

  if (!res.ok) {
    throw new Error(`Assistant request failed: ${res.status}`);
  }

  const data = (await res.json()) as { reply: string };
  return { reply: data.reply };
}

export const hybridAdapter: CrazydouApiAdapter = {
  ...mockAdapter,
  sendAssistantMessage,
};
