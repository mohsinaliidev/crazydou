"use client";

import { useState } from "react";
import {
  ClipboardCheck,
  Image as ImageIcon,
  Loader2,
  Plug,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChartCard, RingChart } from "@/components/ui/chart-card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useWebsites,
  useCreateWebsite,
  useWebsiteSummary,
  useAudits,
  useAudit,
  useTriggerAudit,
  useKeywords,
  useExpandKeywords,
  useClusters,
  useRunClustering,
  usePages,
  useOptimizeMeta,
} from "@/features/seo/api/hooks";
import { getConnector } from "@/lib/mock/connectors";

const SEO_CONNECTOR_IDS = [
  "google-search-console",
  "google-analytics",
  "pagespeed",
  "semrush",
  "dataforseo",
  "searxng",
  "site-crawler",
  "wordpress",
];

export function SeoStudio() {
  const { data: websites = [], isLoading: websitesLoading } = useWebsites();
  const [explicitSelectedId, setExplicitSelectedId] = useState<string | null>(null);
  const selectedId = explicitSelectedId ?? websites[0]?.id ?? null;

  return (
    <div>
      <PageHeader
        title="SEO Studio"
        description="Real crawls, real keyword expansion, real clustering — run against a website you own."
      />

      <div className="px-4 pt-3 sm:px-6">
        <WebsitePicker
          websites={websites}
          loading={websitesLoading}
          selectedId={selectedId}
          onSelect={setExplicitSelectedId}
        />
      </div>

      {!selectedId ? (
        <p className="mx-4 mt-6 rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground sm:mx-6">
          Add a website above to run your first audit.
        </p>
      ) : (
        <Tabs defaultValue="overview" className="px-4 pt-3 sm:px-6">
          <TabsList className="flex-wrap justify-start gap-1 overflow-x-auto">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="audits">Audits</TabsTrigger>
            <TabsTrigger value="keywords">Keywords</TabsTrigger>
            <TabsTrigger value="clusters">Clusters</TabsTrigger>
            <TabsTrigger value="content">Optimizer</TabsTrigger>
            <TabsTrigger value="images">Images</TabsTrigger>
            <TabsTrigger value="connections">Connections</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="py-4">
            <OverviewTab websiteId={selectedId} />
          </TabsContent>
          <TabsContent value="audits" className="py-4">
            <AuditsTab websiteId={selectedId} />
          </TabsContent>
          <TabsContent value="keywords" className="py-4">
            <KeywordsTab websiteId={selectedId} />
          </TabsContent>
          <TabsContent value="clusters" className="py-4">
            <ClustersTab websiteId={selectedId} />
          </TabsContent>
          <TabsContent value="content" className="py-4">
            <ContentTab websiteId={selectedId} />
          </TabsContent>
          <TabsContent value="images" className="py-4">
            <ImagesTab websiteId={selectedId} />
          </TabsContent>
          <TabsContent value="connections" className="py-4">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {SEO_CONNECTOR_IDS.map((id) => {
                const connector = getConnector(id);
                if (!connector) return null;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface p-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{connector.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {connector.description}
                      </p>
                    </div>
                    <Plug className="size-3.5 shrink-0 text-muted-foreground" />
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              These are paid third-party tools (SEMrush, DataForSEO) shown as future optional
              integrations — the tabs above already work without them, using free, self-hosted
              equivalents (our own crawler, Google Autocomplete, self-hosted embeddings).
            </p>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

function WebsitePicker({
  websites,
  loading,
  selectedId,
  onSelect,
}: {
  websites: { id: string; domainUrl: string }[];
  loading: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [newUrl, setNewUrl] = useState("");
  const createWebsite = useCreateWebsite();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const url = newUrl.trim();
    if (!url) return;
    createWebsite.mutate(url.startsWith("http") ? url : `https://${url}`, {
      onSuccess: (website) => {
        onSelect(website.id);
        setNewUrl("");
      },
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {loading ? (
        <Loader2 className="size-4 animate-spin text-muted-foreground" />
      ) : (
        websites.map((w) => (
          <button
            key={w.id}
            onClick={() => onSelect(w.id)}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${
              w.id === selectedId
                ? "border-accent-purple bg-accent-purple/10 text-accent-purple"
                : "border-border text-muted-foreground hover:bg-surface-hover"
            }`}
          >
            {w.domainUrl.replace(/^https?:\/\//, "")}
          </button>
        ))
      )}

      <form onSubmit={handleAdd} className="flex items-center gap-1.5">
        <Input
          value={newUrl}
          onChange={(e) => setNewUrl(e.target.value)}
          placeholder="example.com"
          className="h-7 w-40"
        />
        <Button type="submit" size="icon-sm" disabled={createWebsite.isPending || !newUrl.trim()}>
          {createWebsite.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Plus className="size-3.5" />
          )}
        </Button>
      </form>
    </div>
  );
}

function OverviewTab({ websiteId }: { websiteId: string }) {
  const { data: summary, isLoading } = useWebsiteSummary(websiteId);
  const triggerAudit = useTriggerAudit(websiteId);

  if (isLoading) return <TabSkeleton />;

  return (
    <div className="space-y-5">
      <MetricStrip
        metrics={[
          { label: "Health score", value: summary?.healthScore?.toString() ?? "—" },
          { label: "Tracked keywords", value: (summary?.keywordCount ?? 0).toString() },
          { label: "Clusters", value: (summary?.clusterCount ?? 0).toString() },
          { label: "Pages scored", value: (summary?.pageCount ?? 0).toString() },
          {
            label: "Critical issues",
            value: (summary?.issuesBySeverity.CRITICAL ?? 0).toString(),
          },
          {
            label: "Total issues",
            value: Object.values(summary?.issuesBySeverity ?? {}).reduce(
              (a, b) => a + b,
              0
            ).toString(),
          },
        ]}
      />

      <Button onClick={() => triggerAudit.mutate()} disabled={triggerAudit.isPending} size="sm">
        {triggerAudit.isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <ClipboardCheck className="size-3.5" />
        )}
        Run audit
      </Button>

      {summary?.latestAuditStatus && (
        <p className="text-xs text-muted-foreground">
          Latest audit: <StatusBadge label={summary.latestAuditStatus} tone={
            summary.latestAuditStatus === "COMPLETED" ? "success" : "info"
          } />
          {summary.lastAuditedAt && ` — ${new Date(summary.lastAuditedAt).toLocaleString()}`}
        </p>
      )}
    </div>
  );
}

function AuditsTab({ websiteId }: { websiteId: string }) {
  const { data: audits = [], isLoading } = useAudits(websiteId);
  const triggerAudit = useTriggerAudit(websiteId);
  const latestAuditId = audits[0]?.id ?? null;
  const { data: latestAudit } = useAudit(websiteId, latestAuditId);

  if (isLoading) return <TabSkeleton />;

  return (
    <div className="space-y-4">
      <Button onClick={() => triggerAudit.mutate()} disabled={triggerAudit.isPending} size="sm">
        {triggerAudit.isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <RefreshCw className="size-3.5" />
        )}
        Run new audit
      </Button>

      {!latestAudit ? (
        <p className="text-sm text-muted-foreground">No audits yet — run one above.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
          <div className="rounded-lg border border-border bg-surface p-4">
            {latestAudit.status !== "COMPLETED" ? (
              <div className="flex flex-col items-center gap-2 py-6 text-center">
                <Loader2 className="size-5 animate-spin text-accent-purple" />
                <p className="text-xs text-muted-foreground">Crawling — {latestAudit.status}</p>
              </div>
            ) : (
              <>
                <RingChart
                  percent={latestAudit.healthScore ?? 0}
                  label="health"
                  className="mx-auto"
                  ringClassName="stroke-accent-blue"
                />
                <p className="mt-3 text-center text-xs text-muted-foreground">
                  {latestAudit.pageCrawls?.length ?? 0} URLs crawled
                </p>
              </>
            )}
          </div>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Severity</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Issue</TableHead>
                  <TableHead>Fix</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(latestAudit.issues ?? []).map((issue) => (
                  <TableRow key={issue.id}>
                    <TableCell>
                      <StatusBadge
                        label={issue.severity}
                        tone={
                          issue.severity === "CRITICAL"
                            ? "danger"
                            : issue.severity === "HIGH"
                              ? "warning"
                              : "neutral"
                        }
                      />
                    </TableCell>
                    <TableCell className="text-muted-foreground">{issue.category}</TableCell>
                    <TableCell className="max-w-xs">{issue.message}</TableCell>
                    <TableCell className="max-w-xs text-muted-foreground">
                      {issue.fixSuggestion}
                    </TableCell>
                  </TableRow>
                ))}
                {(latestAudit.issues ?? []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      No issues found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}

function KeywordsTab({ websiteId }: { websiteId: string }) {
  const { data: keywords = [], isLoading } = useKeywords(websiteId);
  const expand = useExpandKeywords(websiteId);
  const [seed, setSeed] = useState("");

  function handleExpand(e: React.FormEvent) {
    e.preventDefault();
    if (!seed.trim()) return;
    expand.mutate(seed.trim());
    setSeed("");
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleExpand} className="flex items-center gap-1.5">
        <Input
          value={seed}
          onChange={(e) => setSeed(e.target.value)}
          placeholder="Seed keyword, e.g. plumber in lahore"
          className="h-8 w-72"
        />
        <Button type="submit" size="sm" disabled={expand.isPending || !seed.trim()}>
          {expand.isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : (
            <Search className="size-3.5" />
          )}
          Expand
        </Button>
      </form>
      {expand.isSuccess && (
        <p className="text-xs text-muted-foreground">
          Expansion queued — refreshing in a few seconds (real Google Autocomplete lookups).
        </p>
      )}

      {isLoading ? (
        <TabSkeleton />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Keyword</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Intent</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keywords.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.term}</TableCell>
                  <TableCell className="text-muted-foreground">{row.source}</TableCell>
                  <TableCell className="text-muted-foreground">{row.intent ?? "—"}</TableCell>
                </TableRow>
              ))}
              {keywords.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No keywords yet — expand a seed keyword above.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function ClustersTab({ websiteId }: { websiteId: string }) {
  const { data: clusters = [], isLoading } = useClusters(websiteId);
  const runClustering = useRunClustering(websiteId);

  return (
    <div className="space-y-4">
      <Button onClick={() => runClustering.mutate()} disabled={runClustering.isPending} size="sm">
        {runClustering.isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Sparkles className="size-3.5" />
        )}
        Cluster keywords
      </Button>

      {isLoading ? (
        <TabSkeleton />
      ) : clusters.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No clusters yet — expand some keywords first, then cluster them.
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {clusters.map((cluster) => (
            <div key={cluster.id} className="rounded-lg border border-border p-3">
              <p className="text-sm font-medium">{cluster.name}</p>
              {cluster.urlSlug && (
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">/{cluster.urlSlug}</p>
              )}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {cluster.keywords.map(({ keyword }) => (
                  <StatusBadge key={keyword.id} label={keyword.term} tone="info" />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContentTab({ websiteId }: { websiteId: string }) {
  const { data: pages = [], isLoading } = usePages(websiteId);
  const optimizeMeta = useOptimizeMeta(websiteId);

  return (
    <div className="space-y-4">
      <Button onClick={() => optimizeMeta.mutate()} disabled={optimizeMeta.isPending} size="sm">
        {optimizeMeta.isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Sparkles className="size-3.5" />
        )}
        Generate meta titles &amp; descriptions
      </Button>
      <p className="text-xs text-muted-foreground">Run an audit first — this needs crawled pages.</p>

      {isLoading ? (
        <TabSkeleton />
      ) : (
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Page</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Content score</TableHead>
                <TableHead>Readability</TableHead>
                <TableHead>Words</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.map((page) => (
                <TableRow key={page.id}>
                  <TableCell className="max-w-[220px] truncate font-mono text-xs">
                    {page.url}
                  </TableCell>
                  <TableCell className="max-w-xs truncate">
                    {page.selectedTitle ?? "—"}
                  </TableCell>
                  <TableCell>{page.contentScore ?? "—"}</TableCell>
                  <TableCell>{page.readabilityScore ?? "—"}</TableCell>
                  <TableCell>{page.wordCount ?? "—"}</TableCell>
                </TableRow>
              ))}
              {pages.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No pages scored yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function ImagesTab({ websiteId }: { websiteId: string }) {
  const { data: pages = [], isLoading } = usePages(websiteId);
  const images = pages.flatMap((p) => p.images);
  const missingAlt = images.filter((i) => i.altTextStatus === "MISSING");

  if (isLoading) return <TabSkeleton />;

  return (
    <ChartCard title="Image SEO" description={`${images.length} images found across crawled pages`}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <ImageIcon className="size-4 text-accent-cyan" />
          <p className="mt-3 text-lg font-semibold">{missingAlt.length}</p>
          <p className="text-sm font-medium">Missing alt text</p>
          <p className="mt-2 text-xs text-muted-foreground">
            Generate contextual alt text from a page&apos;s Content Optimizer tab.
          </p>
        </div>
      </div>
    </ChartCard>
  );
}

function TabSkeleton() {
  return (
    <div className="flex items-center justify-center py-10">
      <Loader2 className="size-5 animate-spin text-muted-foreground" />
    </div>
  );
}
