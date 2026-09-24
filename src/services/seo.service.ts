import { apiRequest } from "./api-client";

export const seoService = {
  projects: () => apiRequest("/seo/projects"),
  createProject: (input: { name: string; website: string }) => apiRequest("/seo/projects", { method: "POST", body: JSON.stringify(input) }),
  runAudit: (projectId: string) => apiRequest(`/seo/projects/${projectId}/audits`, { method: "POST" }),
  saveKeyword: (projectId: string, input: { phrase: string; volume?: number; difficulty?: number; intent?: string }) =>
    apiRequest(`/seo/projects/${projectId}/keywords`, { method: "POST", body: JSON.stringify(input) }),
  generateReport: (projectId: string, input: { name: string; data?: Record<string, unknown> }) =>
    apiRequest(`/seo/projects/${projectId}/reports`, { method: "POST", body: JSON.stringify(input) }),
};
