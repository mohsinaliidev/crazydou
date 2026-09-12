import type { ComponentProps } from "react";
import { cn } from "cn";

/**
 * Premium translucent surface for dashboard/marketing widgets — a
 * glassmorphism variant of the plain `bg-surface` card used elsewhere.
 * Built on theme tokens (not hardcoded white) so it reads correctly in
 * both the light default theme and `.dark`. Reserve for hero/widget-level
 * chrome; ordinary content cards should keep using flat `bg-surface`.
 */
function GlassCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="glass-card"
      className={cn(
        "relative overflow-hidden rounded-xl border border-border/70 bg-surface-raised/70 shadow-sm backdrop-blur-xl",
        "before:pointer-events-none before:absolute before:inset-0 before:bg-gradient-to-br before:from-foreground/[0.03] before:to-transparent",
        className,
      )}
      {...props}
    />
  );
}

export { GlassCard };
