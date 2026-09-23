"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ClipboardList,
  Image,
  Loader2,
  Megaphone,
  Mic2,
  Plus,
  Search,
  Send,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { BarChart, ChartCard } from "@/components/ui/chart-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { MetricStrip } from "@/components/shared/metric-strip";
import { PageHeader } from "@/components/shared/page-header";
import { Sparkline } from "@/components/shared/sparkline";
import { StatusBadge } from "@/components/shared/status-badge";
import { useComposeFlow } from "@/features/workflows/api/hooks";
import { useMarketingWorkspace } from "@/features/marketing/api/hooks";
import {
  useGenerateCaption,
  useContentItem,
  useCompetitors,
  useAddCompetitor,
  useRemoveCompetitor,
} from "@/features/marketing/api/real-hooks";
import { cn } from "@/lib/utils";
import type { ContentStatus, MarketingWorkspace, SocialAccountRecord } from "@/types";

export type MarketingWorkbenchView =
  | "marketing"
  | "social"
  | "creator"
  | "competitors"
  | "captions"
  | "voice"
  | "strategy"
  | "calendar"
  | "ads"
  | "brand"
  | "assistant";

const MODULES = [
  { label: "Social Media", href: "/social", icon: Users },
  { label: "SEO Intelligence", href: "/seo", icon: Search },
  { label: "Competitors", href: "/competitors", icon: Target },
  { label: "Content Creator", href: "/social/create", icon: Image },
  { label: "Ads Manager", href: "/ads", icon: Megaphone },
  { label: "Strategy", href: "/strategy", icon: ClipboardList },
  { label: "Calendar", href: "/content-calendar", icon: CalendarDays },
  { label: "Brand", href: "/brand", icon: Sparkles },
  { label: "Reports", href: "/marketing", icon: BarChart3 },
];

const STATUS_TONE: Record<ContentStatus, "neutral" | "success" | "warning" | "info"> = {
  draft: "neutral",
  review: "warning",
  scheduled: "info",
  published: "success",
};

function sum(accounts: SocialAccountRecord[], key: keyof Pick<SocialAccountRecord, "followers" | "reach" | "postsPublished" | "comments" | "messages">) {
  return accounts.reduce((total, account) => total + account[key], 0);
}

function average(accounts: SocialAccountRecord[], key: keyof Pick<SocialAccountRecord, "engagementRate" | "growthPct">) {
  const connected = accounts.filter((account) => account.status !== "not_connected");
  if (connected.length === 0) return 0;
  return connected.reduce((total, account) => total + account[key], 0) / connected.length;
}

function compact(value: number) {
  return Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function MarketingWorkbench({ view }: { view: MarketingWorkbenchView }) {
  const { data, isLoading } = useMarketingWorkspace();

  if (isLoading || !data) {
    return (
      <div className="space-y-4 p-4 sm:p-6">
        <div className="h-20 rounded-lg border border-border bg-surface" />
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="h-72 rounded-lg border border-border bg-surface lg:col-span-2" />
          <div className="h-72 rounded-lg border border-border bg-surface" />
        </div>
      </div>
    );
  }

  const content = {
    marketing: <MarketingCommandCenter data={data} />,
    social: <SocialStudio data={data} />,
    creator: <CreatorStudio data={data} />,
    competitors: <CompetitorStudio />,
    captions: <CaptionStudio />,
    voice: <VoiceStudio />,
    strategy: <StrategyStudio />,
    calendar: <CalendarStudio data={data} />,
    ads: <AdsStudio data={data} />,
    brand: <BrandStudio data={data} />,
    assistant: <MarketingAssistant />,
  }[view];

  return content;
}

function StudioFrame({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <PageHeader title={title} description={description}>{action}</PageHeader>
      <div className="space-y-5 p-4 sm:p-6">{children}</div>
    </div>
  );
}

function ModuleRail() {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {MODULES.map((item) => (
        <Link key={item.href} href={item.href} className="flex items-center gap-3 rounded-lg border border-border bg-surface p-3 transition-colors hover:bg-surface-hover">
          <span className="flex size-9 items-center justify-center rounded-md bg-accent-purple/10 text-accent-purple">
            <item.icon className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{item.label}</p>
            <p className="truncate text-xs text-muted-foreground">Open module</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function MarketingCommandCenter({ data }: { data: MarketingWorkspace }) {
  const accounts = data.socialAccounts;
  const metrics = [
    { label: "Followers", value: compact(sum(accounts, "followers")) },
    { label: "Engagement", value: `${average(accounts, "engagementRate").toFixed(1)}%` },
    { label: "Reach", value: compact(sum(accounts, "reach")) },
    { label: "Posts", value: String(sum(accounts, "postsPublished")), hint: "28d" },
    { label: "Comments", value: compact(sum(accounts, "comments")) },
    { label: "Messages", value: compact(sum(accounts, "messages")) },
  ];

  return (
    <StudioFrame
      title="Marketing Studio"
      description="A command center for social, SEO, competitors, content, ads, strategy, calendar, brand, and reports."
      action={<Button className="gap-1.5" render={<Link href="/marketing-ai" />}><Sparkles className="size-3.5" /> Ask Marketing AI</Button>}
    >
      <MetricStrip metrics={metrics} />
      <ModuleRail />
      <div className="grid gap-4 lg:grid-cols-3">
        <ChartCard title="Weekly reach" description="Owned and paid channels" className="lg:col-span-2">
          <BarChart data={data.weeklyReach} barClassName="bg-accent-blue/75" valueFormatter={compact} />
        </ChartCard>
        <Panel title="Marketing reports">
          <div className="space-y-2">
            {data.reports.map((report) => (
              <div key={report.id} className="flex items-center justify-between gap-3 rounded-md border border-border p-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{report.name}</p>
                  <p className="text-xs text-muted-foreground">{report.range} by {report.owner}</p>
                </div>
                <StatusBadge label={report.status} tone={report.status === "ready" ? "success" : report.status === "generating" ? "info" : "neutral"} />
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </StudioFrame>
  );
}

function SocialStudio({ data }: { data: MarketingWorkspace }) {
  const accounts = data.socialAccounts;
  return (
    <StudioFrame title="Social Studio" description="Manage platforms, publishing, inbox activity, and analytics from one operational view." action={<Button className="gap-1.5" render={<Link href="/social/create" />}><Plus className="size-3.5" /> Create post</Button>}>
      <MetricStrip
        metrics={[
          { label: "Total followers", value: compact(sum(accounts, "followers")) },
          { label: "Engagement rate", value: `${average(accounts, "engagementRate").toFixed(1)}%` },
          { label: "Reach", value: compact(sum(accounts, "reach")) },
          { label: "Published", value: String(sum(accounts, "postsPublished")) },
          { label: "Comments", value: compact(sum(accounts, "comments")) },
          { label: "Growth", value: `+${average(accounts, "growthPct").toFixed(1)}%` },
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="Connected platforms" className="lg:col-span-2">
          <div className="grid gap-2 sm:grid-cols-2">
            {accounts.map((account) => (
              <div key={account.id} className="rounded-lg border border-border p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{account.platform}</p>
                    <p className="text-xs text-muted-foreground">{account.handle}</p>
                  </div>
                  <StatusBadge label={account.status.replace("_", " ")} tone={account.status === "connected" ? "success" : account.status === "requires_review" ? "warning" : "neutral"} />
                </div>
                <div className="mt-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-lg font-semibold">{compact(account.followers)}</p>
                    <p className="text-xs text-muted-foreground">followers</p>
                  </div>
                  <Sparkline values={account.weeklyGrowth} className="h-7 w-20" strokeClassName="stroke-accent-cyan" />
                </div>
              </div>
            ))}
          </div>
        </Panel>
        <Panel title="Audience activity">
          <BarChart data={data.audienceActivity} className="h-36" barClassName="bg-accent-cyan/75" />
        </Panel>
      </div>
      <ChartCard title="Engagement trend" description="Four-week trend">
        <BarChart data={data.engagementTrend} barClassName="bg-success/70" valueFormatter={(value) => `${value}%`} />
      </ChartCard>
    </StudioFrame>
  );
}

function CreatorStudio({ data }: { data: MarketingWorkspace }) {
  const [prompt, setPrompt] = useState("Launch Crazydou Marketing Studio for growth teams");
  const [platform, setPlatform] = useState("Instagram");
  const [goal, setGoal] = useState("Generate demo requests");
  const [isGenerating, setGenerating] = useState(false);
  const concept = useMemo(() => ({
    title: `${platform} ${goal.toLowerCase()} concept`,
    caption: `${prompt}. Show the workflow, the approval checkpoint, and the measurable outcome in one clear story.`,
    hashtags: ["#MarketingAI", "#ContentOps", "#Crazydou"],
    suggestions: ["Use brand purple only for the call to action", "Lead with the workflow before the result", "Keep the final frame focused on one metric"],
  }), [goal, platform, prompt]);

  function generate() {
    setGenerating(true);
    window.setTimeout(() => setGenerating(false), 700);
  }

  return (
    <StudioFrame title="AI Content Creator" description="Generate social posts, ads, banners, stories, reels, and short-video concepts from the brand system.">
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Panel title="Creative brief">
          <div className="space-y-3">
            <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className="min-h-24" />
            <Input value={platform} onChange={(event) => setPlatform(event.target.value)} placeholder="Platform" />
            <Input value={data.brand.voice} readOnly aria-label="Brand voice" />
            <Input value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="Goal" />
            <Button onClick={generate} disabled={isGenerating} className="w-full gap-1.5">
              {isGenerating ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
              Generate creative
            </Button>
          </div>
        </Panel>
        <Panel title="AI output" className="overflow-hidden">
          <div className={cn("grid gap-4 transition-opacity", isGenerating && "opacity-40")}>
            <div className="aspect-video rounded-lg border border-border bg-[linear-gradient(135deg,var(--surface-raised),var(--surface),color-mix(in_oklch,var(--accent-purple)_18%,var(--surface)))] p-4">
              <div className="flex h-full flex-col justify-between">
                <StatusBadge label={concept.title} tone="purple" className="w-fit" />
                <div>
                  <p className="max-w-xl text-2xl font-semibold tracking-tight">Your AI Marketing Team</p>
                  <p className="mt-2 max-w-md text-sm text-muted-foreground">{concept.caption}</p>
                </div>
              </div>
            </div>
            <OutputBlock title="Caption" value={concept.caption} />
            <div className="flex flex-wrap gap-1.5">{concept.hashtags.map((tag) => <StatusBadge key={tag} label={tag} tone="info" />)}</div>
            <ul className="grid gap-2 sm:grid-cols-3">{concept.suggestions.map((item) => <li key={item} className="rounded-md border border-border p-2 text-xs text-muted-foreground">{item}</li>)}</ul>
          </div>
        </Panel>
      </div>
    </StudioFrame>
  );
}

function CompetitorStudio() {
  const { data: competitors = [], isLoading } = useCompetitors();
  const addCompetitor = useAddCompetitor();
  const removeCompetitor = useRemoveCompetitor();
  const [brandName, setBrandName] = useState("");

  function handleAdd() {
    if (!brandName.trim()) return;
    addCompetitor.mutate(
      { brandName: brandName.trim(), platform: "INSTAGRAM" },
      { onSuccess: () => setBrandName("") }
    );
  }

  return (
    <StudioFrame
      title="Competitor Intelligence"
      description="Track brands you're watching — manually flagged, not auto-scraped (no free unlimited competitor-data source exists)."
      action={
        <div className="flex items-center gap-1.5">
          <Input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="Brand name"
            className="h-8 w-40"
          />
          <Button
            variant="outline"
            className="gap-1.5"
            onClick={handleAdd}
            disabled={addCompetitor.isPending || !brandName.trim()}
          >
            <Plus className="size-3.5" /> Add competitor
          </Button>
        </div>
      }
    >
      {isLoading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="size-5 animate-spin text-muted-foreground" />
        </div>
      ) : competitors.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
          No competitors tracked yet — add one above.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {competitors.map((competitor) => (
            <Panel key={competitor.id} title={competitor.brandName}>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">{competitor.platform}</p>
                <p className="text-sm">{competitor.followers.toLocaleString()} followers</p>
                <p className="text-sm text-muted-foreground">Engagement: {competitor.engagement}</p>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => removeCompetitor.mutate(competitor.id)}
                  className="mt-2"
                >
                  Remove
                </Button>
              </div>
            </Panel>
          ))}
        </div>
      )}
    </StudioFrame>
  );
}

function CaptionStudio() {
  const [topic, setTopic] = useState("AI marketing workflow for agencies");
  const [contentId, setContentId] = useState<string | null>(null);
  const generate = useGenerateCaption();
  const { data: content } = useContentItem(contentId);

  const caption = content?.captions[0];
  const isGenerating = generate.isPending || (Boolean(contentId) && content?.status !== "PENDING_REVIEW" && content?.status !== "FAILED");

  function handleGenerate() {
    generate.mutate(topic, { onSuccess: (result) => setContentId(result.id) });
  }

  return (
    <StudioFrame
      title="Caption and Hashtag Engine"
      description="Generated by your self-hosted Ollama model — not a template."
    >
      <Panel title="Prompt">
        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <Input value={topic} onChange={(event) => setTopic(event.target.value)} />
          <Button onClick={handleGenerate} disabled={isGenerating || !topic.trim()} className="gap-1.5">
            {isGenerating ? <Loader2 className="size-3.5 animate-spin" /> : <Sparkles className="size-3.5" />}
            Generate
          </Button>
        </div>
      </Panel>

      {content?.status === "FAILED" && (
        <p className="text-sm text-destructive">Generation failed — try again.</p>
      )}

      {caption ? (
        <Panel title="Caption">
          <p className="text-sm whitespace-pre-wrap">{caption.text}</p>
          {caption.hashtags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {caption.hashtags.map((tag) => (
                <StatusBadge key={tag} label={tag} tone="info" />
              ))}
            </div>
          )}
        </Panel>
      ) : isGenerating ? (
        <Panel title="Caption">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-3.5 animate-spin" /> Generating…
          </div>
        </Panel>
      ) : null}
    </StudioFrame>
  );
}

function VoiceStudio() {
  return (
    <StudioFrame title="AI Voice Generator" description="Prepare voiceovers for reels, advertisements, product videos, and explainers.">
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Panel title="Voice settings">
          <div className="space-y-3">
            <Textarea defaultValue="Crazydou turns scattered marketing tasks into one AI-operated workflow." className="min-h-28" />
            <Input defaultValue="Confident narrator" />
            <Input defaultValue="English" />
            <Input defaultValue="Optimistic, precise" />
            <Input defaultValue="1.05x speed" />
            <Button className="w-full gap-1.5"><Mic2 className="size-4" /> Generate preview</Button>
          </div>
        </Panel>
        <Panel title="Audio preview">
          <div className="rounded-lg border border-border bg-background p-4">
            <div className="flex h-20 items-center gap-1">{Array.from({ length: 40 }).map((_, index) => <span key={index} className="w-1 rounded-full bg-accent-purple/70" style={{ height: `${18 + ((index * 17) % 46)}px` }} />)}</div>
            <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground"><span>00:00</span><span>Generated preview - 18s</span></div>
          </div>
        </Panel>
      </div>
    </StudioFrame>
  );
}

function StrategyStudio() {
  return (
    <StudioFrame title="Strategy Planner" description="Generate a 30-day plan with content pillars, posting schedule, campaign ideas, growth plan, hashtags, and ads guidance.">
      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Panel title="Inputs"><div className="space-y-3"><Input defaultValue="AI workflow SaaS" /><Input defaultValue="Marketing operators and agencies" /><Input defaultValue="Increase qualified demos" /><Input defaultValue="$12,000 monthly budget" /><Button className="w-full gap-1.5"><Sparkles className="size-4" /> Generate plan</Button></div></Panel>
        <Panel title="30-day strategy">
          <div className="grid gap-3 sm:grid-cols-2">
            {["Content pillars", "Posting schedule", "Campaign ideas", "Growth plan", "Hashtag strategy", "Advertising recommendations"].map((section, index) => (
              <div key={section} className="rounded-md border border-border p-3">
                <p className="text-sm font-medium">{section}</p>
                <p className="mt-1 text-xs text-muted-foreground">{["Educate on visible AI work", "3 LinkedIn posts, 2 short videos, 1 newsletter weekly", "Workflow teardown series plus retargeting", "Convert SEO topics into product workflows", "Blend category, pain, and role tags", "Fund demos from high-intent SEO and competitor terms"][index]}</p>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </StudioFrame>
  );
}

function CalendarStudio({ data }: { data: MarketingWorkspace }) {
  return (
    <StudioFrame title="Content Calendar" description="Plan, review, schedule, and publish marketing assets across every channel." action={<Button className="gap-1.5"><Plus className="size-3.5" /> New content</Button>}>
      <div className="grid gap-3 md:grid-cols-5">
        {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => (
          <Panel key={day} title={day}>
            <div className="space-y-2">
              {data.calendar.filter((item) => item.date === day).map((item) => (
                <div key={item.id} className="rounded-md border border-border p-2">
                  <div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-medium">{item.title}</p><StatusBadge label={item.status} tone={STATUS_TONE[item.status]} /></div>
                  <p className="mt-1 text-xs text-muted-foreground">{item.type} for {item.platform}</p>
                </div>
              ))}
            </div>
          </Panel>
        ))}
      </div>
    </StudioFrame>
  );
}

function AdsStudio({ data }: { data: MarketingWorkspace }) {
  return (
    <StudioFrame title="Ads Manager AI" description="Control Meta and Google campaigns with recommendations for budget, audiences, creative, and campaign ideas.">
      <MetricStrip metrics={[
        { label: "Spend", value: `$${compact(data.campaigns.reduce((total, campaign) => total + campaign.spend, 0))}` },
        { label: "Avg CTR", value: `${(data.campaigns.reduce((total, campaign) => total + campaign.ctr, 0) / data.campaigns.length).toFixed(1)}%` },
        { label: "Conversions", value: String(data.campaigns.reduce((total, campaign) => total + campaign.conversions, 0)) },
        { label: "Avg ROI", value: `${(data.campaigns.reduce((total, campaign) => total + campaign.roi, 0) / data.campaigns.length).toFixed(1)}x` },
        { label: "Platforms", value: "2" },
        { label: "AI actions", value: "7" },
      ]} />
      <div className="overflow-hidden rounded-lg border border-border">
        <Table><TableHeader><TableRow><TableHead>Campaign</TableHead><TableHead>Platform</TableHead><TableHead>Status</TableHead><TableHead>Spend</TableHead><TableHead>CTR</TableHead><TableHead>Conv.</TableHead><TableHead>ROI</TableHead><TableHead>AI recommendation</TableHead></TableRow></TableHeader><TableBody>
          {data.campaigns.map((campaign) => <TableRow key={campaign.id}><TableCell className="font-medium">{campaign.name}</TableCell><TableCell>{campaign.platform}</TableCell><TableCell><StatusBadge label={campaign.status} tone={campaign.status === "active" ? "success" : campaign.status === "learning" ? "info" : "neutral"} /></TableCell><TableCell>${campaign.spend.toLocaleString()}</TableCell><TableCell>{campaign.ctr}%</TableCell><TableCell>{campaign.conversions}</TableCell><TableCell>{campaign.roi}x</TableCell><TableCell className="max-w-xs text-muted-foreground">{campaign.recommendation}</TableCell></TableRow>)}
        </TableBody></Table>
      </div>
    </StudioFrame>
  );
}

function BrandStudio({ data }: { data: MarketingWorkspace }) {
  return (
    <StudioFrame title="Brand Center" description="Central brand profile used by content, captions, strategy, ads, and Marketing AI.">
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Panel title={data.brand.name}>
          <p className="text-sm text-muted-foreground">{data.brand.voice}</p>
          <p className="mt-3 text-xs text-muted-foreground">{data.brand.audience}</p>
          <div className="mt-4 flex gap-2">{data.brand.colors.map((color) => <span key={color} className="size-8 rounded-md border border-border" style={{ backgroundColor: color }} title={color} />)}</div>
        </Panel>
        <Panel title="Brand rules">
          <div className="grid gap-2 sm:grid-cols-2">{data.brand.rules.map((rule) => <div key={rule} className="rounded-md border border-border p-3 text-sm text-muted-foreground">{rule}</div>)}</div>
        </Panel>
      </div>
    </StudioFrame>
  );
}

function MarketingAssistant() {
  const [prompt, setPrompt] = useState("Create an Instagram campaign for Crazydou Marketing Studio");
  const [result, setResult] = useState<{ workflowId: string; summary: string } | null>(null);
  const compose = useComposeFlow();

  async function send() {
    const response = await compose.mutateAsync(prompt);
    setResult(response);
  }

  return (
    <StudioFrame title="Marketing AI" description="Ask for campaigns, competitor analysis, SEO improvements, content plans, ads optimization, or workflow creation.">
      <div className="grid gap-4 lg:grid-cols-[420px_1fr]">
        <Panel title="Conversation">
          <div className="space-y-3">
            <Textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} className="min-h-32" />
            <Button onClick={send} disabled={compose.isPending || !prompt.trim()} className="w-full gap-1.5">{compose.isPending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} Send</Button>
          </div>
        </Panel>
        <Panel title="Action result">
          {result ? <div className="space-y-3"><p className="text-sm text-muted-foreground">{result.summary}</p><Button variant="outline" render={<Link href={`/automations/${result.workflowId}`} />}>Open generated workflow</Button></div> : <p className="text-sm text-muted-foreground">Marketing AI can create workflows through the same compose-flow boundary used elsewhere in Crazydou.</p>}
        </Panel>
      </div>
    </StudioFrame>
  );
}

function Panel({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-lg border border-border bg-surface p-4", className)}>
      <h2 className="text-sm font-medium">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function OutputBlock({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <p className="mt-1 text-sm">{value}</p>
    </div>
  );
}
