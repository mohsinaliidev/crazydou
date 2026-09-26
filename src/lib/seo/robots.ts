/**
 * A real robots.txt parser (RFC 9309 semantics): rules are grouped by
 * User-agent, the most specific matching group wins, and within a group the
 * longest matching path wins (Allow beats Disallow on a tie). `*` and `$`
 * wildcards work. The previous parser only understood `Disallow` under `*`.
 */

export interface RobotsGroup {
  agents: string[];
  rules: { allow: boolean; pattern: string }[];
  crawlDelay?: number;
}

export interface RobotsFile {
  groups: RobotsGroup[];
  sitemaps: string[];
  /** Lines we couldn't make sense of — worth surfacing as a finding. */
  invalidLines: string[];
}

export function parseRobots(text: string): RobotsFile {
  const groups: RobotsGroup[] = [];
  const sitemaps: string[] = [];
  const invalidLines: string[] = [];
  let current: RobotsGroup | null = null;
  let lastWasAgent = false;

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const colon = line.indexOf(":");
    if (colon === -1) {
      invalidLines.push(rawLine.trim());
      continue;
    }
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();

    if (key === "user-agent") {
      // Consecutive User-agent lines share one group.
      if (!current || !lastWasAgent) {
        current = { agents: [], rules: [] };
        groups.push(current);
      }
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
      continue;
    }
    lastWasAgent = false;

    if (key === "sitemap") {
      if (value) sitemaps.push(value);
    } else if (key === "allow" || key === "disallow") {
      if (!current) {
        invalidLines.push(rawLine.trim()); // a rule before any User-agent
        continue;
      }
      // "Disallow:" with an empty value means "allow everything" — no rule needed.
      if (value) current.rules.push({ allow: key === "allow", pattern: value });
    } else if (key === "crawl-delay") {
      const seconds = Number(value);
      if (current && Number.isFinite(seconds) && seconds >= 0) current.crawlDelay = seconds;
    } else if (!["host", "clean-param", "noindex"].includes(key)) {
      invalidLines.push(rawLine.trim());
    }
  }

  return { groups, sitemaps, invalidLines };
}

function patternToRegExp(pattern: string): RegExp {
  const anchored = pattern.endsWith("$");
  const body = (anchored ? pattern.slice(0, -1) : pattern)
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  return new RegExp(`^${body}${anchored ? "$" : ""}`);
}

/** Picks the group for a user agent: the longest agent token contained in its name, else "*". */
export function groupFor(robots: RobotsFile, userAgent: string): RobotsGroup | null {
  const ua = userAgent.toLowerCase();
  let best: { group: RobotsGroup; length: number } | null = null;
  for (const group of robots.groups) {
    for (const agent of group.agents) {
      if (agent === "*") {
        if (!best) best = { group, length: 0 };
      } else if (ua.includes(agent) && agent.length > (best?.length ?? -1)) {
        best = { group, length: agent.length };
      }
    }
  }
  return best?.group ?? null;
}

export function isAllowed(robots: RobotsFile | null, userAgent: string, path: string): boolean {
  if (!robots) return true;
  const group = groupFor(robots, userAgent);
  if (!group) return true;

  let verdict = true;
  let bestLength = -1;
  for (const rule of group.rules) {
    if (!patternToRegExp(rule.pattern).test(path)) continue;
    const length = rule.pattern.length;
    if (length > bestLength || (length === bestLength && rule.allow)) {
      bestLength = length;
      verdict = rule.allow;
    }
  }
  return verdict;
}

/** Does this file block the whole site for the given agent (`Disallow: /`)? */
export function blocksEverything(robots: RobotsFile | null, userAgent: string): boolean {
  return robots !== null && !isAllowed(robots, userAgent, "/") && !isAllowed(robots, userAgent, "/index.html");
}
