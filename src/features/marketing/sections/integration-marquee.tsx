import { renderIcon } from "@/lib/icon-registry";
import { MARQUEE_INTEGRATIONS } from "@/features/marketing/data/integrations";

function Row({ direction }: { direction: "left" | "right" }) {
  const items = [...MARQUEE_INTEGRATIONS, ...MARQUEE_INTEGRATIONS];
  return (
    <div className="relative overflow-hidden">
      <div
        className={`marquee-track flex w-max gap-3 ${direction === "left" ? "animate-marquee-left" : "animate-marquee-right"}`}
      >
        {items.map((integration, index) => (
          <div
            key={`${integration.id}-${index}`}
            className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-white/70 transition-all duration-[var(--duration-fast)] hover:scale-105 hover:border-accent-purple/30 hover:text-white hover:shadow-[0_0_24px_-8px_rgba(124,58,237,0.5)]"
            title={integration.name}
          >
            {renderIcon(integration.icon, { className: "size-6" })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function IntegrationMarquee() {
  return (
    <section className="bg-[#07060b] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
          Your tools. One AI operating system.
        </h2>
        <p className="mt-2 text-sm text-white/50">
          Connect the apps, APIs, models and platforms your work already depends on.
        </p>
      </div>

      <div
        className="relative mx-auto mt-10 max-w-5xl space-y-3"
        style={{ maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)" }}
      >
        <Row direction="left" />
        <Row direction="right" />
      </div>
    </section>
  );
}
