import { FeaturesSection } from "@/features/marketing/sections/features-section";
import { FinalCta } from "@/features/marketing/sections/final-cta";
import { HeroSection } from "@/features/marketing/sections/hero-section";
import { MarketingFooter } from "@/features/marketing/sections/marketing-footer";
import { MarketingHeader } from "@/features/marketing/sections/marketing-header";
import { SelfHostedSection } from "@/features/marketing/sections/self-hosted-section";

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
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }} />
      <MarketingHeader />
      <main>
        <HeroSection />
        <FeaturesSection />
        <SelfHostedSection />
        <FinalCta />
      </main>
      <MarketingFooter />
    </div>
  );
}
