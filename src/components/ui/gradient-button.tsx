import type { ComponentProps } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

/**
 * The accent-purple→accent-blue gradient treatment used for primary
 * marketing CTAs, now available as a reusable app-side variant for
 * "premium" primary actions (e.g. Create, Install template, Upgrade).
 */
function GradientButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      data-slot="gradient-button"
      className={cn(
        "border-transparent bg-gradient-to-r from-accent-purple to-accent-blue text-white transition-transform duration-[var(--duration-fast)] hover:-translate-y-px hover:opacity-95",
        className,
      )}
      {...props}
    />
  );
}

export { GradientButton };
