const FETCH_TIMEOUT_MS = 60_000; // a real Lighthouse run takes ~10-20s

export interface LighthouseResult {
  performanceScore: number | null;
  seoScore: number | null;
  accessibilityScore: number | null;
  coreWebVitals: {
    lcpMs: number | null;
    clsScore: number | null;
    tbtMs: number | null;
    speedIndexMs: number | null;
  };
  mobileFriendliness: {
    viewportPassed: boolean;
    tapTargetsPassed: boolean;
    fontSizePassed: boolean;
  };
}

/**
 * Calls the self-hosted Lighthouse service (services/lighthouse) — real
 * headless-Chrome auditing, not an estimate. Returns null on failure
 * (e.g. the target site blocks headless browsers) rather than throwing,
 * so one slow/unreachable site doesn't fail the whole crawl.
 */
export async function runLighthouseAudit(url: string): Promise<LighthouseResult | null> {
  const baseUrl = process.env.LIGHTHOUSE_BASE_URL;
  if (!baseUrl) return null;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${baseUrl}/api/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export const CORE_WEB_VITALS_TARGETS = {
  lcpMs: 2500,
  clsScore: 0.1,
  tbtMs: 200,
};
