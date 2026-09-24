import { getApiMode } from "@/lib/config";
import { mockAdapter } from "./mock-adapter";
import type { CrazydouApiAdapter } from "./adapter";

/**
 * HttpAdapter is not implemented — see skills/backend-api/SKILL.md, that
 * remains Phase 1 mock-only for everything the workflow/agent system
 * still needs. The chat module and SEO Studio each have their own real,
 * independent API clients (src/features/chat/api, src/features/seo/api)
 * instead of going through this adapter — they're real product surfaces
 * with their own Postgres-backed data, not mocked capabilities of this
 * system, so bolting them onto this interface would misrepresent what's
 * actually mocked here.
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
