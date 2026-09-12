export type MarketingPlatform =
  | "Facebook"
  | "Instagram"
  | "LinkedIn"
  | "X"
  | "TikTok"
  | "YouTube"
  | "Pinterest";

export type ContentStatus = "draft" | "review" | "scheduled" | "published";

export interface SocialAccountRecord {
  id: string;
  platform: MarketingPlatform;
  handle: string;
  status: "connected" | "requires_review" | "not_connected";
  followers: number;
  engagementRate: number;
  reach: number;
  postsPublished: number;
  comments: number;
  messages: number;
  growthPct: number;
  weeklyGrowth: number[];
}

export interface CompetitorRecord {
  id: string;
  name: string;
  website: string;
  socialAccounts: string[];
  contentFrequency: string;
  engagement: string;
  bestPosts: string[];
  opportunities: string[];
  similarityScore: number;
}

export interface ContentCalendarItem {
  id: string;
  title: string;
  type: "Image" | "Video" | "Blog" | "Advertisement" | "Story";
  platform: MarketingPlatform;
  date: string;
  status: ContentStatus;
  caption: string;
  hashtags: string[];
}

export interface AdCampaignRecord {
  id: string;
  name: string;
  platform: "Meta Ads" | "Google Ads";
  status: "active" | "learning" | "paused";
  spend: number;
  ctr: number;
  conversions: number;
  roi: number;
  recommendation: string;
}

export interface BrandProfileRecord {
  name: string;
  voice: string;
  audience: string;
  colors: string[];
  fonts: string[];
  rules: string[];
}

export interface MarketingReportRecord {
  id: string;
  name: string;
  range: string;
  owner: string;
  status: "ready" | "generating" | "scheduled";
}

export interface MarketingWorkspace {
  socialAccounts: SocialAccountRecord[];
  competitors: CompetitorRecord[];
  calendar: ContentCalendarItem[];
  campaigns: AdCampaignRecord[];
  brand: BrandProfileRecord;
  reports: MarketingReportRecord[];
  weeklyReach: { label: string; value: number }[];
  engagementTrend: { label: string; value: number }[];
  audienceActivity: { label: string; value: number }[];
}
