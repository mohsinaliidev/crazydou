import { CAPABILITY_STRIP } from "@/features/marketing/data/capabilities";

export function CapabilityStrip() {
  return (
    <section className="border-y border-border bg-surface py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <p className="text-center text-xs font-medium tracking-wide text-muted-foreground uppercase">Built for</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          {CAPABILITY_STRIP.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-sm text-muted-foreground">
              <item.icon className="size-4" aria-hidden="true" />
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
