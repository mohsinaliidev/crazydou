from pydantic import BaseModel


class SocialAccount(BaseModel):
    id: str
    platform: str
    handle: str
    status: str
    followers: int
    engagement_rate: float
    reach: int
    posts_published: int
    comments: int
    messages: int
    growth_pct: float
    weekly_growth: list[int]


class Competitor(BaseModel):
    id: str
    name: str
    website: str
    social_accounts: list[str]
    content_frequency: str
    engagement: str
    best_posts: list[str]
    opportunities: list[str]
    similarity_score: int


class ContentCalendarItem(BaseModel):
    id: str
    title: str
    type: str
    platform: str
    date: str
    status: str
    caption: str
    hashtags: list[str]


class AdCampaign(BaseModel):
    id: str
    name: str
    platform: str
    status: str
    spend: int
    ctr: float
    conversions: int
    roi: float
    recommendation: str


class BrandProfile(BaseModel):
    name: str
    voice: str
    audience: str
    colors: list[str]
    fonts: list[str]
    rules: list[str]


class MarketingReport(BaseModel):
    id: str
    name: str
    range: str
    owner: str
    status: str


class ChartPoint(BaseModel):
    label: str
    value: float


class MarketingWorkspace(BaseModel):
    social_accounts: list[SocialAccount]
    competitors: list[Competitor]
    calendar: list[ContentCalendarItem]
    campaigns: list[AdCampaign]
    brand: BrandProfile
    reports: list[MarketingReport]
    weekly_reach: list[ChartPoint]
    engagement_trend: list[ChartPoint]
    audience_activity: list[ChartPoint]
