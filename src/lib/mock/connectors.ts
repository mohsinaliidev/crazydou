import type { ConnectorManifest } from "@/types";

export const CONNECTORS: ConnectorManifest[] = [
  { id: "gmail", name: "Gmail", description: "Send and read email.", category: "general", icon: "Mail", auth: { type: "oauth2" }, triggers: [], actions: [{ id: "send-email", name: "Send Email", description: "Send an email." }], capabilities: ["send"], status: "coming_soon" },
  { id: "slack", name: "Slack", description: "Post messages and notifications.", category: "communication", icon: "MessageSquare", auth: { type: "oauth2" }, triggers: [], actions: [{ id: "post-message", name: "Post Message", description: "Post a message to a channel." }], capabilities: ["publish"], status: "coming_soon" },
  { id: "notion", name: "Notion", description: "Read and write Notion pages/databases.", category: "productivity", icon: "FileText", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["read", "write"], status: "coming_soon" },
  { id: "google-drive", name: "Google Drive", description: "Store and retrieve files.", category: "productivity", icon: "HardDrive", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["read", "write"], status: "coming_soon" },
  { id: "shopify", name: "Shopify", description: "Manage products and orders.", category: "commerce", icon: "ShoppingBag", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["commerce"], status: "coming_soon" },
  { id: "wordpress", name: "WordPress", description: "Publish and manage content.", category: "general", icon: "Globe", auth: { type: "api_key" }, triggers: [], actions: [{ id: "publish", name: "Publish Post", description: "Publish an article." }], capabilities: ["publish"], status: "mock" },

  { id: "crazydou-local", name: "Crazydou Local", description: "Ollama-compatible local model runtime.", category: "ai", icon: "Cpu", auth: { type: "none" }, triggers: [], actions: [], capabilities: ["text", "tool_calling"], status: "mock" },
  { id: "ollama", name: "Ollama", description: "Run open models locally.", category: "ai", icon: "Cpu", auth: { type: "none" }, triggers: [], actions: [], capabilities: ["text"], status: "requires_config" },
  { id: "openai", name: "OpenAI", description: "GPT models and tools.", category: "ai", icon: "Sparkles", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["text", "vision", "tool_calling"], status: "requires_config" },
  { id: "anthropic", name: "Anthropic", description: "Claude models.", category: "ai", icon: "Sparkles", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["text", "vision", "tool_calling"], status: "requires_config" },
  { id: "google-ai", name: "Google AI", description: "Gemini models.", category: "ai", icon: "Sparkles", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["text", "vision"], status: "requires_config" },
  { id: "huggingface", name: "Hugging Face", description: "Open model hub.", category: "ai", icon: "Sparkles", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["text", "embedding"], status: "requires_config" },
  { id: "comfyui", name: "ComfyUI", description: "Local image/video generation workflows.", category: "media", icon: "Image", auth: { type: "none" }, triggers: [], actions: [], capabilities: ["image", "video"], status: "requires_config" },

  { id: "github", name: "GitHub", description: "Repositories, branches, and pull requests.", category: "developer", icon: "Github", auth: { type: "oauth2" }, triggers: [{ id: "push", name: "Push", description: "On push to a branch." }], actions: [{ id: "create-pr", name: "Create Pull Request", description: "Open a pull request." }], capabilities: ["read", "write"], status: "mock" },
  { id: "gitlab", name: "GitLab", description: "Repositories and CI/CD.", category: "developer", icon: "GitBranch", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["read", "write"], status: "coming_soon" },

  { id: "google-search-console", name: "Google Search Console", description: "Search performance data.", category: "seo", icon: "Search", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["read"], status: "mock" },
  { id: "google-analytics", name: "Google Analytics", description: "Site traffic and conversions.", category: "seo", icon: "BarChart3", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["read"], status: "requires_config" },
  { id: "pagespeed", name: "PageSpeed Insights", description: "Core Web Vitals and performance audits.", category: "seo", icon: "Gauge", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["read"], status: "requires_config" },
  { id: "semrush", name: "Semrush", description: "Keyword research, backlinks, competitor analysis.", category: "seo", icon: "TrendingUp", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["Keyword Research", "Backlinks", "Competitor Analysis", "Domain Analytics"], status: "requires_config" },
  { id: "dataforseo", name: "DataForSEO", description: "SERP and keyword data API.", category: "seo", icon: "Database", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["Keyword Research", "SERP"], status: "requires_config" },
  { id: "searxng", name: "SearXNG", description: "Self-hosted meta search.", category: "seo", icon: "Search", auth: { type: "none" }, triggers: [], actions: [], capabilities: ["search"], status: "mock" },
  { id: "site-crawler", name: "Site Crawler", description: "Crawl a site for technical SEO issues.", category: "seo", icon: "Bot", auth: { type: "none" }, triggers: [], actions: [], capabilities: ["crawl"], status: "mock" },
  { id: "google-sheets", name: "Google Sheets", description: "Read and write spreadsheet rows.", category: "data", icon: "Table", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["read", "write"], status: "mock" },

  { id: "meta-ads", name: "Meta Ads", description: "Facebook and Instagram advertising.", category: "marketing", icon: "Megaphone", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish", "analytics"], status: "requires_config" },
  { id: "facebook", name: "Facebook", description: "Pages and posts.", category: "social", icon: "Facebook", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "instagram", name: "Instagram", description: "Posts and stories.", category: "social", icon: "Instagram", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "whatsapp", name: "WhatsApp", description: "Business messaging.", category: "social", icon: "MessageCircle", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["messaging"], status: "coming_soon" },
  { id: "linkedin", name: "LinkedIn", description: "Company page posts.", category: "social", icon: "Linkedin", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "x", name: "X", description: "Posts and analytics.", category: "social", icon: "Twitter", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "youtube", name: "YouTube", description: "Video uploads and analytics.", category: "social", icon: "Youtube", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish", "analytics"], status: "coming_soon" },

  { id: "wechat", name: "WeChat", description: "Official Account publishing.", category: "china", icon: "MessageCircle", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "douyin", name: "Douyin", description: "Short-form video publishing.", category: "china", icon: "Video", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "xiaohongshu", name: "Xiaohongshu", description: "Lifestyle content publishing.", category: "china", icon: "BookImage", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "weibo", name: "Weibo", description: "Microblogging.", category: "china", icon: "MessageSquare", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["publish"], status: "coming_soon" },
  { id: "baidu", name: "Baidu", description: "Search and maps.", category: "china", icon: "Search", auth: { type: "api_key" }, triggers: [], actions: [], capabilities: ["search"], status: "coming_soon" },
  { id: "alibaba", name: "Alibaba", description: "Commerce platform.", category: "china", icon: "ShoppingBag", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["commerce"], status: "coming_soon" },
  { id: "alipay", name: "Alipay", description: "Payments.", category: "china", icon: "Wallet", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["payment"], status: "coming_soon" },
  { id: "dingtalk", name: "DingTalk", description: "Enterprise messaging.", category: "china", icon: "MessageCircle", auth: { type: "oauth2" }, triggers: [], actions: [], capabilities: ["messaging"], status: "coming_soon" },
];

export function getConnector(id: string): ConnectorManifest | undefined {
  return CONNECTORS.find((connector) => connector.id === id);
}
