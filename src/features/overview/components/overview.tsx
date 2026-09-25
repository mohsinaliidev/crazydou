"use client";

import Link from "next/link";
import { ArrowRight, MessageSquare, Search, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MetricStrip } from "@/components/shared/metric-strip";
import { PageHeader } from "@/components/shared/page-header";
import { useWebsites, useWebsiteSummary } from "@/features/seo/api/hooks";
import { useCampaigns, useContentList } from "@/features/social/api/hooks";

export function Overview({ userName }: { userName: string }) {
  const firstName = userName.split(" ")[0];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${firstName}`}
        description="Self-hosted SEO and social automation, running on your own models — every number below is live, not sample data."
      />
      <div className="grid gap-4 p-4 sm:p-6 lg:grid-cols-3">
        <ChatCard />
        <SeoCard />
        <SocialCard />
      </div>
    </div>
  );
}

function StudioCard({
  icon: Icon,
  title,
  description,
  href,
  cta,
  children,
}: {
  icon: typeof Sparkles;
  title: string;
  description: string;
  href: string;
  cta: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-purple/10 text-accent-purple">
          <Icon className="size-4.5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-sm font-semibold">{title}</h2>
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        </div>
      </div>
      {children}
      <Button variant="outline" size="sm" className="mt-auto gap-1.5 self-start" nativeButton={false} render={<Link href={href} />}>
        {cta} <ArrowRight className="size-3.5" />
      </Button>
    </div>
  );
}

function ChatCard() {
  return (
    <StudioCard
      icon={MessageSquare}
      title="Chat"
      description="A standalone, self-hosted ChatGPT-style assistant — real streaming replies from a local model, no per-message limits."
      href="/chat"
      cta="Open Chat"
    />
  );
}

function SeoCard() {
  const { data: websites = [], isLoading } = useWebsites();
  const firstWebsite = websites[0];
  const { data: summary } = useWebsiteSummary(firstWebsite?.id ?? null);

  return (
    <StudioCard
      icon={Search}
      title="SEO Studio"
      description="Real crawls, keyword expansion, clustering, and Core Web Vitals — run against a site you own."
      href="/seo"
      cta={websites.length === 0 ? "Add your first website" : "Open SEO Studio"}
    >
      {!isLoading && websites.length > 0 && (
        <MetricStrip
          metrics={[
            { label: "Sites tracked", value: String(websites.length) },
            { label: "Health score", value: summary?.healthScore?.toString() ?? "—" },
            { label: "Keywords", value: String(summary?.keywordCount ?? 0) },
          ]}
        />
      )}
    </StudioCard>
  );
}

function SocialCard() {
  const { data: content = [], isLoading: contentLoading } = useContentList();
  const { data: campaigns = [], isLoading: campaignsLoading } = useCampaigns();
  const pendingReview = content.filter((c) => c.status === "PENDING_REVIEW").length;

  return (
    <StudioCard
      icon={Sparkles}
      title="Social Studio"
      description="Generate captions, images and voice-overs with the same local models — review before anything goes out."
      href="/social"
      cta={content.length === 0 ? "Generate your first post" : "Open Social Studio"}
    >
      {!contentLoading && !campaignsLoading && content.length > 0 && (
        <MetricStrip
          metrics={[
            { label: "Content items", value: String(content.length) },
            { label: "Awaiting review", value: String(pendingReview) },
            { label: "Campaigns", value: String(campaigns.length) },
          ]}
        />
      )}
    </StudioCard>
  );
}
