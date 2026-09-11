import { getConnector } from "@/lib/mock/connectors";

const MARQUEE_CONNECTOR_IDS = [
  "github",
  "gmail",
  "slack",
  "notion",
  "wordpress",
  "shopify",
  "google-drive",
  "meta-ads",
  "instagram",
  "youtube",
  "linkedin",
  "whatsapp",
  "google-search-console",
  "semrush",
  "ollama",
  "openai",
  "anthropic",
  "google-ai",
  "wechat",
  "douyin",
  "xiaohongshu",
  "alibaba",
  "alipay",
] as const;

export interface MarqueeIntegration {
  id: string;
  name: string;
  icon: string;
}

export const MARQUEE_INTEGRATIONS: MarqueeIntegration[] = MARQUEE_CONNECTOR_IDS.map((id) => {
  const connector = getConnector(id);
  return { id, name: connector?.name ?? id, icon: connector?.icon ?? "Blocks" };
});
