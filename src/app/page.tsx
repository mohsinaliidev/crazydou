import { AgentBento } from "@/features/marketing/sections/agent-bento";
import { ApprovalSection } from "@/features/marketing/sections/approval-section";
import { CapabilityStrip } from "@/features/marketing/sections/capability-strip";
import { CollaborationSection } from "@/features/marketing/sections/collaboration-section";
import { DeploymentSection } from "@/features/marketing/sections/deployment-section";
import { FinalCta } from "@/features/marketing/sections/final-cta";
import { HeroSection } from "@/features/marketing/sections/hero-section";
import { IntegrationMarquee } from "@/features/marketing/sections/integration-marquee";
import { MarketingFooter } from "@/features/marketing/sections/marketing-footer";
import { MarketingHeader } from "@/features/marketing/sections/marketing-header";
import { StudioShowcase } from "@/features/marketing/sections/studio-showcase";
import { TemplateRail } from "@/features/marketing/sections/template-rail";
import { UseCaseSelectorLight } from "@/features/marketing/sections/use-case-selector-light";
import { WorkflowShowcase } from "@/features/marketing/sections/workflow-showcase";
import { DeveloperPreviewVisual } from "@/features/marketing/graphics/developer-preview";
import { MarketingPreviewVisual } from "@/features/marketing/graphics/marketing-preview";
import { SeoPreviewVisual } from "@/features/marketing/graphics/seo-preview";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Crazydou",
  description: "AI Work Operating System — automate, build, and operate with AI.",
  url: "https://crazydou.com",
};

export default function MarketingHome() {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
      />
      <MarketingHeader />
      <main>
        <HeroSection />
        <CapabilityStrip />
        <WorkflowShowcase />
        <IntegrationMarquee />
        <AgentBento />
        <DeploymentSection />
        <UseCaseSelectorLight />
        {/*
          Sticky scroll-stack: each studio card pins and the next slides
          over it. Wrapped in its own stacking context (isolate) so the
          z-index values used to layer the cards can never leak out and
          paint over ApprovalSection/CollaborationSection/etc. below —
          without this wrapper, an explicit z-index on a position:sticky
          element competes at the *page's* stacking level, not just within
          this group, and permanently covers any later sibling that has no
          z-index of its own (which is every plain section after it).
        */}
        <div className="relative isolate">
          <StudioShowcase
            tone="light"
            eyebrow="SEO Studio"
            heading="Turn SEO research into a repeatable system."
            description="Research keywords, brief content, generate drafts, and publish — with a real agent doing the work and a human approving it."
            cta="Explore SEO Studio"
            ctaHref="/seo"
            visual={<SeoPreviewVisual />}
            stackIndex={0}
          />
          <StudioShowcase
            tone="light"
            reverse
            eyebrow="Marketing Studio"
            heading="From campaign idea to live creative."
            description="Draft audiences and creative, route for approval, and launch — with every step visible before spend happens."
            cta="Explore Marketing Studio"
            ctaHref="/marketing"
            visual={<MarketingPreviewVisual />}
            stackIndex={1}
          />
          <StudioShowcase
            tone="light"
            eyebrow="Developer Studio"
            heading={"Code when you need it.\nAgents when you don't."}
            description="A developer agent implements a scoped task, runs tests, and opens a pull request for human review — on your repository, your branch."
            cta="Explore Developer Studio"
            ctaHref="/developer"
            visual={<DeveloperPreviewVisual />}
            stackIndex={2}
          />
        </div>
        <ApprovalSection />
        <CollaborationSection />
        <TemplateRail />
        <FinalCta />
      </main>
      <MarketingFooter />
    </div>
  );
}
