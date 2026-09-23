/**
 * Real fetch calls against this app's own /api/websites/* route handlers —
 * not part of CrazydouApiAdapter, since that interface models the
 * separate mock workflow/agent system. This is its own real backend.
 */

export interface Website {
  id: string;
  domainUrl: string;
  verified: boolean;
  createdAt: string;
}

export interface AuditIssue {
  id: string;
  category: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  pageUrl: string | null;
  message: string;
  fixSuggestion: string | null;
}

export interface PageCrawl {
  id: string;
  url: string;
  statusCode: number | null;
  title: string | null;
  metaDescription: string | null;
  h1Count: number;
  wordCount: number;
  indexable: boolean;
}

export interface TechnicalCheck {
  id: string;
  checkType: string;
  metricName: string;
  value: string | null;
  target: string | null;
  passed: boolean;
}

export interface AuditRun {
  id: string;
  websiteId: string;
  status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED";
  healthScore: number | null;
  startedAt: string;
  completedAt: string | null;
  pageCrawls?: PageCrawl[];
  issues?: AuditIssue[];
  technicalChecks?: TechnicalCheck[];
}

export interface Keyword {
  id: string;
  term: string;
  source: "PRIMARY" | "EXPANSION" | "GAP" | "LSI";
  intent: string | null;
  searchVolume: number | null;
  difficultyScore: number | null;
}

export interface KeywordCluster {
  id: string;
  name: string;
  urlSlug: string | null;
  keywords: { keyword: Keyword }[];
}

export interface PageSEO {
  id: string;
  url: string;
  selectedTitle: string | null;
  selectedDescription: string | null;
  contentScore: number | null;
  wordCount: number | null;
  readabilityScore: string | null;
  images: { id: string; originalUrl: string; altText: string | null; altTextStatus: string }[];
}

export interface WebsiteSummary {
  latestAuditStatus: string | null;
  healthScore: number | null;
  lastAuditedAt: string | null;
  issuesBySeverity: { CRITICAL: number; HIGH: number; MEDIUM: number; LOW: number };
  keywordCount: number;
  clusterCount: number;
  pageCount: number;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const seoApi = {
  listWebsites: () => request<{ websites: Website[] }>("/api/websites").then((r) => r.websites),
  createWebsite: (domainUrl: string) =>
    request<{ website: Website }>("/api/websites", {
      method: "POST",
      body: JSON.stringify({ domainUrl }),
    }).then((r) => r.website),
  deleteWebsite: (id: string) => request<void>(`/api/websites/${id}`, { method: "DELETE" }),

  getSummary: (websiteId: string) =>
    request<{ summary: WebsiteSummary }>(`/api/websites/${websiteId}/summary`).then((r) => r.summary),

  listAudits: (websiteId: string) =>
    request<{ auditRuns: AuditRun[] }>(`/api/websites/${websiteId}/audits`).then((r) => r.auditRuns),
  getAudit: (websiteId: string, auditId: string) =>
    request<{ auditRun: AuditRun }>(`/api/websites/${websiteId}/audits/${auditId}`).then(
      (r) => r.auditRun
    ),
  triggerAudit: (websiteId: string) =>
    request<{ auditRun: AuditRun }>(`/api/websites/${websiteId}/audits`, { method: "POST" }).then(
      (r) => r.auditRun
    ),

  listKeywords: (websiteId: string) =>
    request<{ keywords: Keyword[] }>(`/api/websites/${websiteId}/keywords`).then((r) => r.keywords),
  expandKeywords: (websiteId: string, seedKeyword: string) =>
    request<{ status: string }>(`/api/websites/${websiteId}/keywords/expand`, {
      method: "POST",
      body: JSON.stringify({ seedKeyword }),
    }),

  listClusters: (websiteId: string) =>
    request<{ clusters: KeywordCluster[] }>(`/api/websites/${websiteId}/clusters`).then(
      (r) => r.clusters
    ),
  runClustering: (websiteId: string) =>
    request<{ clusters: KeywordCluster[] }>(`/api/websites/${websiteId}/clusters`, {
      method: "POST",
    }).then((r) => r.clusters),

  listPages: (websiteId: string) =>
    request<{ pages: PageSEO[] }>(`/api/websites/${websiteId}/pages`).then((r) => r.pages),
  optimizeMeta: (websiteId: string) =>
    request<{ pages: PageSEO[] }>(`/api/websites/${websiteId}/pages/optimize-meta`, {
      method: "POST",
    }).then((r) => r.pages),
};
