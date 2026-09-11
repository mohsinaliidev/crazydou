export interface AdminUser {
  id: string;
  name: string;
  email: string;
  status: "active" | "invited" | "suspended";
  plan: string;
  workspaces: number;
  createdAt: string;
  lastActiveAt: string;
}

export const ADMIN_USERS: AdminUser[] = [
  { id: "u-1", name: "Abdullah Azam", email: "crazydou.pk@gmail.com", status: "active", plan: "Pro", workspaces: 1, createdAt: "2026-08-01T00:00:00Z", lastActiveAt: "2026-09-11T09:00:00Z" },
  { id: "u-2", name: "Sara Malik", email: "sara@example.com", status: "active", plan: "Team", workspaces: 2, createdAt: "2026-08-05T00:00:00Z", lastActiveAt: "2026-09-10T14:00:00Z" },
  { id: "u-3", name: "Omar Farooq", email: "omar@example.com", status: "invited", plan: "Free", workspaces: 1, createdAt: "2026-09-09T00:00:00Z", lastActiveAt: "2026-09-09T00:00:00Z" },
  { id: "u-4", name: "Hina Raza", email: "hina@example.com", status: "suspended", plan: "Free", workspaces: 1, createdAt: "2026-07-20T00:00:00Z", lastActiveAt: "2026-08-15T00:00:00Z" },
];

export interface AdminConnectorHealth {
  connectorId: string;
  name: string;
  status: "healthy" | "degraded" | "down" | "not_used";
  usage24h: number;
  failureRate: number;
}

export const ADMIN_CONNECTOR_HEALTH: AdminConnectorHealth[] = [
  { connectorId: "github", name: "GitHub", status: "healthy", usage24h: 142, failureRate: 0.01 },
  { connectorId: "wordpress", name: "WordPress", status: "healthy", usage24h: 38, failureRate: 0 },
  { connectorId: "google-search-console", name: "Google Search Console", status: "healthy", usage24h: 61, failureRate: 0.02 },
  { connectorId: "crazydou-local", name: "Crazydou Local", status: "degraded", usage24h: 210, failureRate: 0.08 },
  { connectorId: "meta-ads", name: "Meta Ads", status: "not_used", usage24h: 0, failureRate: 0 },
  { connectorId: "douyin", name: "Douyin", status: "not_used", usage24h: 0, failureRate: 0 },
];
