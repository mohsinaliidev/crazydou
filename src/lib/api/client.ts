import { getApiMode } from "@/lib/config";
import { mockAdapter } from "./mock-adapter";
import type { CrazydouApiAdapter } from "./adapter";

/**
 * HttpAdapter is not implemented in Phase 1 — Crazydou has no backend
 * dependency yet. Swapping NEXT_PUBLIC_API_MODE=http requires providing a
 * real implementation here; until then this throws clearly instead of
 * silently falling back, so a misconfiguration is never mistaken for a
 * dead backend. The frontend must never fail to start because of this —
 * see skills/backend-api/SKILL.md.
 */
function resolveAdapter(): CrazydouApiAdapter {
  const mode = getApiMode();
  if (mode === "http") {
    throw new Error(
      "NEXT_PUBLIC_API_MODE=http is set but no HttpAdapter is implemented yet. Use mock mode for Phase 1.",
    );
  }
  return mockAdapter;
}

export const api: CrazydouApiAdapter = resolveAdapter();
