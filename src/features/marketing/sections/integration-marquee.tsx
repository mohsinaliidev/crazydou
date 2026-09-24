import { InfiniteMarquee } from "@/components/shared/infinite-marquee";
import { renderIcon } from "@/lib/icon-registry";
import { MARQUEE_INTEGRATIONS, type MarqueeIntegration } from "@/features/marketing/data/integrations";

function IntegrationTile({ integration }: { integration: MarqueeIntegration }) {
  return (
    <div
      className="flex size-16 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground shadow-sm transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 hover:scale-105 hover:border-accent-purple/30 hover:text-foreground hover:shadow-[0_0_24px_-8px_rgba(124,58,237,0.28)]"
      title={integration.name}
    >
      {renderIcon(integration.icon, { className: "size-6" })}
    </div>
  );
}

export function IntegrationMarquee() {
  const rowA = MARQUEE_INTEGRATIONS.slice(0, Math.ceil(MARQUEE_INTEGRATIONS.length / 2));
  const rowB = MARQUEE_INTEGRATIONS.slice(Math.ceil(MARQUEE_INTEGRATIONS.length / 2));

  return (
    <section className="bg-surface py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Your tools. One AI operating system.
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Connect the apps, APIs, models and platforms your work already depends on.
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-5xl space-y-3">
        <InfiniteMarquee
          items={rowA}
          getKey={(item, index) => `${item.id}-${index}`}
          renderItem={(item) => <IntegrationTile integration={item} />}
          direction="left"
          speed={42}
        />
        <InfiniteMarquee
          items={rowB}
          getKey={(item, index) => `${item.id}-${index}`}
          renderItem={(item) => <IntegrationTile integration={item} />}
          direction="right"
          speed={38}
        />
      </div>
    </section>
  );
}
