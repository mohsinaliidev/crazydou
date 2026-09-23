import { getApiMode } from "@/lib/config";
import { hybridAdapter } from "./hybrid-adapter";
import type { CrazydouApiAdapter } from "./adapter";

/**
 * A full HttpAdapter (every method backed by a real API) is still not
 * implemented — see skills/backend-api/SKILL.md, that remains Phase 1
 * mock-only. hybridAdapter is a narrower, real exception: the assistant
 * now has a genuine backend (self-hosted Ollama), so it's real while
 * everything else stays mock. NEXT_PUBLIC_API_MODE=http still throws
 * clearly rather than silently returning an adapter that doesn't fully
 * deliver on "http" — hybridAdapter is deliberately a separate opt-in
 * (default now), not a redefinition of what "http" mode means.
 */
function resolveAdapter(): CrazydouApiAdapter {
  const mode = getApiMode();
  if (mode === "http") {
    throw new Error(
      "NEXT_PUBLIC_API_MODE=http is set but no full HttpAdapter is implemented yet. Use mock mode for Phase 1.",
    );
  }
  return hybridAdapter;
}

export const api: CrazydouApiAdapter = resolveAdapter();
