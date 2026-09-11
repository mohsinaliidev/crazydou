import type { ConnectionRecord } from "@/types";

export const CONNECTIONS: ConnectionRecord[] = [
  { id: "conn-github", connectorId: "github", connectorName: "GitHub", name: "Crazydou Development", workspaceId: "ws-1", status: "connected", capabilities: ["read", "write"], updatedAt: "2026-09-08T10:00:00Z" },
  { id: "conn-wordpress", connectorId: "wordpress", connectorName: "WordPress", name: "crazydou-blog.wordpress.com", workspaceId: "ws-1", status: "connected", capabilities: ["publish"], updatedAt: "2026-09-09T14:20:00Z" },
  { id: "conn-gsc", connectorId: "google-search-console", connectorName: "Google Search Console", name: "SEO Workspace", workspaceId: "ws-1", status: "connected", capabilities: ["read"], updatedAt: "2026-09-07T09:00:00Z" },
  { id: "conn-sheets", connectorId: "google-sheets", connectorName: "Google Sheets", name: "Content Calendar", workspaceId: "ws-1", status: "connected", capabilities: ["read", "write"], updatedAt: "2026-09-05T11:30:00Z" },
  { id: "conn-local", connectorId: "crazydou-local", connectorName: "Crazydou Local", name: "Local runtime", workspaceId: "ws-1", status: "mock", capabilities: ["text"], updatedAt: "2026-09-11T08:00:00Z" },
  { id: "conn-ollama", connectorId: "ollama", connectorName: "Ollama", name: "http://localhost:11434", workspaceId: "ws-1", status: "mock", capabilities: ["text"], updatedAt: "2026-09-11T08:00:00Z" },
  { id: "conn-searxng", connectorId: "searxng", connectorName: "SearXNG", name: "Self-hosted instance", workspaceId: "ws-1", status: "mock", capabilities: ["search"], updatedAt: "2026-09-10T08:00:00Z" },
  { id: "conn-meta", connectorId: "meta-ads", connectorName: "Meta Ads", name: "Meta Business Account", workspaceId: "ws-1", status: "not_configured", capabilities: [], updatedAt: "2026-09-01T00:00:00Z" },
  { id: "conn-semrush", connectorId: "semrush", connectorName: "Semrush", name: "Semrush Account", workspaceId: "ws-1", status: "not_configured", capabilities: [], updatedAt: "2026-09-01T00:00:00Z" },
  { id: "conn-douyin", connectorId: "douyin", connectorName: "Douyin", name: "Douyin Creator Account", workspaceId: "ws-1", status: "requires_approval", capabilities: [], updatedAt: "2026-09-01T00:00:00Z" },
  { id: "conn-alibaba", connectorId: "alibaba", connectorName: "Alibaba", name: "Alibaba Merchant Account", workspaceId: "ws-1", status: "not_configured", capabilities: [], updatedAt: "2026-09-01T00:00:00Z" },
];
