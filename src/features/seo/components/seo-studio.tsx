"use client";

import Link from "next/link";
import {
  ClipboardCheck,
  FileSearch,
  FileText,
  Link2,
  Plug,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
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
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="audits">Audits</TabsTrigger>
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
          <ComingSoonTab label="Competitor gap analysis" />
        </TabsContent>
        <TabsContent value="content" className="py-4">
          <ComingSoonTab label="Content calendar and briefs" />
        </TabsContent>
        <TabsContent value="audits" className="py-4">
          <ComingSoonTab label="Site audit issue explorer" />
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
