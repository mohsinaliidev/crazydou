"use client";

import Link from "next/link";
import {
  ClipboardCheck,
  Image,
  FileSearch,
  FileText,
  Link2,
  Plug,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import { BarChart, ChartCard, RingChart } from "@/components/ui/chart-card";
import { MetricStrip } from "@/components/shared/metric-strip";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useWorkflows } from "@/features/workflows/api/hooks";
import { AGENTS } from "@/lib/mock/agents";
import { getConnector } from "@/lib/mock/connectors";

const QUICK_TEMPLATES = [
  { label: "Keyword Research", icon: Search },
  { label: "Content Brief", icon: FileSearch },
  { label: "SEO Article", icon: FileText },
  { label: "Technical Audit", icon: ClipboardCheck },
  { label: "Competitor Gap", icon: Users },
  { label: "Internal Links", icon: Link2 },
  { label: "Rank Monitor", icon: TrendingUp },
];

const KEYWORDS = [
  { keyword: "ai workflow automation", volume: 8100, difficulty: "Medium", intent: "Commercial", position: "—", change: "New", serp: "Featured Snippet", country: "US" },
  { keyword: "workflow builder for teams", volume: 1900, difficulty: "Low", intent: "Commercial", position: 12, change: "+3", serp: "—", country: "US" },
  { keyword: "ai agent platform", volume: 5400, difficulty: "High", intent: "Informational", position: "—", change: "New", serp: "—", country: "US" },
  { keyword: "n8n alternative", volume: 720, difficulty: "Low", intent: "Comparison", position: 8, change: "-1", serp: "People Also Ask", country: "US" },
];

const AUDIT_ITEMS = [
  { area: "Indexability", status: "Pass", impact: "All money pages are indexable.", score: 94 },
  { area: "Robots.txt", status: "Review", impact: "Staging block pattern should be removed from production.", score: 72 },
  { area: "Sitemap", status: "Pass", impact: "184 URLs submitted, 172 discovered.", score: 88 },
  { area: "Broken links", status: "Critical", impact: "9 internal links return 404.", score: 51 },
  { area: "Duplicate content", status: "Review", impact: "5 template pages share near-identical meta copy.", score: 68 },
  { area: "Core Web Vitals", status: "Review", impact: "LCP is slow on two comparison pages.", score: 74 },
];

const CONTENT_OPPORTUNITIES = [
  { page: "/ai-workflow-automation", keyword: "ai workflow automation", title: "AI Workflow Automation Platform", readability: 82, eeat: "Needs proof points", action: "Add customer workflow examples and author review." },
  { page: "/marketing-ai", keyword: "ai marketing assistant", title: "AI Marketing Assistant", readability: 76, eeat: "Good", action: "Strengthen H2s around planning, approval, and reporting." },
  { page: "/seo-automation", keyword: "seo automation software", title: "SEO Automation Software", readability: 71, eeat: "Needs sources", action: "Add SERP preview and comparison table." },
];

const IMAGE_SEO = [
  { issue: "Missing alt text", count: 18, recommendation: "Generate descriptive alt text for feature screenshots." },
  { issue: "Large PNG files", count: 7, recommendation: "Compress and convert static graphics to WebP." },
  { issue: "Duplicate alt text", count: 11, recommendation: "Use page-specific context for repeated product images." },
  { issue: "File names", count: 23, recommendation: "Rename generic exports to descriptive slugs." },
];

const LINK_GRAPH = [
  { label: "Homepage", links: ["Marketing AI", "SEO Studio", "Templates"] },
  { label: "SEO Studio", links: ["Keyword Intelligence", "Content Optimizer", "Internal Links"] },
  { label: "Marketing AI", links: ["Ads Manager", "Strategy Planner", "Content Calendar"] },
  { label: "Templates", links: ["SEO Content Engine", "Meta Ads Optimizer"] },
];

const SEO_CONNECTOR_IDS = ["google-search-console", "google-analytics", "pagespeed", "semrush", "dataforseo", "searxng", "site-crawler", "wordpress"];

export function SeoStudio() {
  const { data: workflows = [] } = useWorkflows();
  const seoWorkflows = workflows.filter((w) => w.folder === "SEO");
  const seoAgents = AGENTS.filter((a) => a.tools.some((t) => t.startsWith("seo.")));

  return (
    <div>
      <PageHeader
        title="SEO Studio"
        description="Research, audit, brief, write, and publish — with an SEO agent doing the work."
      />

      <Tabs defaultValue="overview" className="px-4 pt-3 sm:px-6">
        <TabsList className="flex-wrap justify-start gap-1 overflow-x-auto">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
          <TabsTrigger value="competitors">Competitors</TabsTrigger>
          <TabsTrigger value="clusters">Clusters</TabsTrigger>
          <TabsTrigger value="content">Optimizer</TabsTrigger>
          <TabsTrigger value="audits">Audits</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
          <TabsTrigger value="links">Internal Links</TabsTrigger>
          <TabsTrigger value="backlinks">Backlinks</TabsTrigger>
          <TabsTrigger value="automations">Automations</TabsTrigger>
          <TabsTrigger value="agents">Agents</TabsTrigger>
          <TabsTrigger value="connections">Connections</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-5 py-4">
          <MetricStrip
            metrics={[
              { label: "Health score", value: "82" },
              { label: "Tracked keywords", value: "148" },
              { label: "Organic clicks", value: "3.2K", hint: "last 28 days" },
              { label: "Avg. position", value: "14.6" },
              { label: "Issues", value: "9", hint: "3 critical" },
              { label: "Content opportunities", value: "22" },
            ]}
          />

          <div>
            <p className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Quick templates
            </p>
            <div className="flex flex-wrap gap-2">
              {QUICK_TEMPLATES.map((template) => (
                <Link
                  key={template.label}
                  href="/automations"
                  className="flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-xs transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover"
                >
                  <template.icon className="size-3.5 text-accent-purple" /> {template.label}
                </Link>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="keywords" className="py-4">
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Keyword</TableHead>
                  <TableHead>Intent</TableHead>
                  <TableHead>Volume</TableHead>
                  <TableHead>Difficulty</TableHead>
                  <TableHead>Position</TableHead>
                  <TableHead>Change</TableHead>
                  <TableHead>SERP</TableHead>
                  <TableHead>Country</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {KEYWORDS.map((row) => (
                  <TableRow key={row.keyword}>
                    <TableCell className="font-medium">{row.keyword}</TableCell>
                    <TableCell className="text-muted-foreground">{row.intent}</TableCell>
                    <TableCell className="text-muted-foreground">{row.volume.toLocaleString()}</TableCell>
                    <TableCell className="text-muted-foreground">{row.difficulty}</TableCell>
                    <TableCell className="text-muted-foreground">{row.position}</TableCell>
                    <TableCell className="text-muted-foreground">{row.change}</TableCell>
                    <TableCell className="text-muted-foreground">{row.serp}</TableCell>
                    <TableCell className="text-muted-foreground">{row.country}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="competitors" className="py-4">
          <div className="grid gap-4 lg:grid-cols-3">
            {["HubSpot", "Semrush", "Ahrefs"].map((name, index) => (
              <div key={name} className="rounded-lg border border-border bg-surface p-4">
                <p className="text-sm font-medium">{name}</p>
                <p className="mt-1 text-xs text-muted-foreground">Keyword gap: {18 - index * 4} opportunities</p>
                <BarChart
                  data={[
                    { label: "Us", value: 42 + index * 3 },
                    { label: name, value: 64 - index * 5 },
                  ]}
                  className="mt-3 h-24"
                  barClassName="bg-accent-blue/70"
                />
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="clusters" className="py-4">
          <div className="rounded-lg border border-border bg-surface p-4">
            <p className="text-sm font-medium">Keyword cluster map</p>
            <div className="mt-4 grid gap-3 lg:grid-cols-[220px_1fr]">
              <div className="rounded-lg border border-accent-purple/30 bg-accent-purple/10 p-3">
                <p className="text-sm font-medium">AI Work Operating System</p>
                <p className="mt-1 text-xs text-muted-foreground">Pillar topic</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  ["Workflow automation", "ai workflow automation", "visual workflow builder"],
                  ["Agent operations", "ai agent platform", "agent workflow"],
                  ["Marketing intelligence", "marketing ai assistant", "seo automation software"],
                ].map(([cluster, ...keywords]) => (
                  <div key={cluster} className="rounded-lg border border-border p-3">
                    <p className="text-sm font-medium">{cluster}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {keywords.map((keyword) => <StatusBadge key={keyword} label={keyword} tone="info" />)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="content" className="py-4">
          <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader><TableRow><TableHead>Page</TableHead><TableHead>Keyword</TableHead><TableHead>Readability</TableHead><TableHead>E-E-A-T</TableHead><TableHead>AI action</TableHead></TableRow></TableHeader>
                <TableBody>
                  {CONTENT_OPPORTUNITIES.map((item) => (
                    <TableRow key={item.page}>
                      <TableCell className="font-mono text-xs">{item.page}</TableCell>
                      <TableCell>{item.keyword}</TableCell>
                      <TableCell>{item.readability}</TableCell>
                      <TableCell className="text-muted-foreground">{item.eeat}</TableCell>
                      <TableCell className="max-w-sm text-muted-foreground">{item.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div className="rounded-lg border border-border bg-surface p-4">
              <p className="text-sm font-medium">SERP preview</p>
              <div className="mt-3 rounded-md border border-border bg-background p-3">
                <p className="text-sm text-accent-blue">Crazydou - AI Work Operating System</p>
                <p className="mt-1 text-xs text-success">https://crazydou.com/marketing-ai</p>
                <p className="mt-1 text-xs text-muted-foreground">Plan, create, approve, publish, and report on marketing work with AI workflows.</p>
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="audits" className="py-4">
          <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
            <div className="rounded-lg border border-border bg-surface p-4">
              <RingChart percent={82} label="health" className="mx-auto" ringClassName="stroke-accent-blue" />
              <p className="mt-3 text-center text-xs text-muted-foreground">Latest crawl: 184 URLs</p>
            </div>
            <div className="overflow-hidden rounded-lg border border-border">
              <Table>
                <TableHeader><TableRow><TableHead>Area</TableHead><TableHead>Status</TableHead><TableHead>Score</TableHead><TableHead>Impact</TableHead></TableRow></TableHeader>
                <TableBody>
                  {AUDIT_ITEMS.map((item) => (
                    <TableRow key={item.area}>
                      <TableCell className="font-medium">{item.area}</TableCell>
                      <TableCell><StatusBadge label={item.status} tone={item.status === "Pass" ? "success" : item.status === "Critical" ? "danger" : "warning"} /></TableCell>
                      <TableCell>{item.score}</TableCell>
                      <TableCell className="text-muted-foreground">{item.impact}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="images" className="py-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {IMAGE_SEO.map((item) => (
              <div key={item.issue} className="rounded-lg border border-border bg-surface p-4">
                <Image className="size-4 text-accent-cyan" />
                <p className="mt-3 text-lg font-semibold">{item.count}</p>
                <p className="text-sm font-medium">{item.issue}</p>
                <p className="mt-2 text-xs text-muted-foreground">{item.recommendation}</p>
              </div>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="links" className="py-4">
          <ChartCard title="Internal link intelligence" description="Site architecture and suggested links">
            <div className="grid gap-3 lg:grid-cols-4">
              {LINK_GRAPH.map((node) => (
                <div key={node.label} className="rounded-lg border border-border bg-background p-3">
                  <p className="text-sm font-medium">{node.label}</p>
                  <div className="mt-2 space-y-1">
                    {node.links.map((link) => <p key={link} className="rounded-md bg-surface px-2 py-1 text-xs text-muted-foreground">{link}</p>)}
                  </div>
                </div>
              ))}
            </div>
          </ChartCard>
        </TabsContent>
        <TabsContent value="backlinks" className="py-4">
          <ComingSoonTab label="Backlink tracking" />
        </TabsContent>

        <TabsContent value="automations" className="py-4">
          {seoWorkflows.length === 0 ? (
            <ComingSoonTab label="SEO automations" />
          ) : (
            <div className="space-y-2">
              {seoWorkflows.map((workflow) => (
                <Link
                  key={workflow.id}
                  href={`/automations/${workflow.id}`}
                  className="flex items-center justify-between rounded-lg border border-border bg-surface px-4 py-2.5 text-sm hover:bg-surface-hover"
                >
                  <span className="font-medium">{workflow.name}</span>
                  <StatusBadge label={workflow.status} tone={workflow.status === "active" ? "success" : "neutral"} />
                </Link>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="agents" className="py-4">
          <div className="grid gap-3 sm:grid-cols-2">
            {seoAgents.map((agent) => (
              <div key={agent.id} className="rounded-lg border border-border bg-surface p-3">
                <p className="text-sm font-medium">{agent.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{agent.description}</p>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="connections" className="py-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SEO_CONNECTOR_IDS.map((id) => {
              const connector = getConnector(id);
              if (!connector) return null;
              return (
                <div key={id} className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{connector.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{connector.description}</p>
                  </div>
                  <Plug className="size-3.5 shrink-0 text-muted-foreground" />
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ComingSoonTab({ label }: { label: string }) {
  return (
    <p className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
      {label} is on the Phase 3 roadmap.
    </p>
  );
}
