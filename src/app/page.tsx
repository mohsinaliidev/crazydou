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
import { SeoPreviewVisual } from "@/features/marketing/graphics/seo-preview";

const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Crazydou",
  description: "Self-hosted SEO and social media automation, with a chat assistant built in.",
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
        <IntegrationMarquee />
        <AgentBento />
        <DeploymentSection />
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
        </div>
        <ApprovalSection />
        <CollaborationSection />
        <FinalCta />
      </main>
      <MarketingFooter />
    </div>
  );
}
