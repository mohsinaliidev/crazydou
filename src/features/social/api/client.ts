/**
 * Real fetch calls against this app's own /api/content and /api/campaigns
 * route handlers — the same pattern as src/features/seo/api/client.ts, not
 * the removed MockAdapter.
 */

export type ContentType = "IMAGE" | "VOICE" | "CAPTION" | "AD";
export type ContentStatus = "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "FAILED";

export interface Caption {
  id: string;
  text: string;
  hashtags: string[];
}

export interface ContentItem {
  id: string;
  type: ContentType;
  prompt: string | null;
  title: string | null;
  description: string | null;
  imageUrl: string | null;
  voiceUrl: string | null;
  status: ContentStatus;
  scheduledAt: string | null;
  publishedAt: string | null;
  createdAt: string;
  captions: Caption[];
}

export interface Campaign {
  id: string;
  name: string;
  budget: string;
  startDate: string;
  endDate: string;
  status: string;
  ads: { id: string; platform: string; budget: string; clicks: number; impressions: number }[];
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

export const socialApi = {
  listContent: () => request<{ content: ContentItem[] }>("/api/content").then((r) => r.content),
  createContent: (input: { type: ContentType; prompt: string; title?: string }) =>
    request<{ content: ContentItem }>("/api/content", {
      method: "POST",
      body: JSON.stringify(input),
    }).then((r) => r.content),
  updateContent: (id: string, input: { status?: ContentStatus; title?: string; description?: string }) =>
    request<{ content: ContentItem }>(`/api/content/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }).then((r) => r.content),
  deleteContent: (id: string) => request<void>(`/api/content/${id}`, { method: "DELETE" }),

  listCampaigns: () => request<{ campaigns: Campaign[] }>("/api/campaigns").then((r) => r.campaigns),
  createCampaign: (input: { name: string; budget: number; startDate: string; endDate: string }) =>
    request<{ campaign: Campaign }>("/api/campaigns", {
      method: "POST",
      body: JSON.stringify(input),
    }).then((r) => r.campaign),
  deleteCampaign: (id: string) => request<void>(`/api/campaigns/${id}`, { method: "DELETE" }),
};
