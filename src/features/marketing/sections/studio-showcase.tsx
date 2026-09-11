import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StudioShowcase({
  tone,
  reverse,
  eyebrow,
  heading,
  description,
  cta,
  ctaHref,
  visual,
}: {
  tone: "dark" | "light";
  reverse?: boolean;
  eyebrow: string;
  heading: string;
  description: string;
  cta: string;
  ctaHref: string;
  visual: ReactNode;
}) {
  const dark = tone === "dark";
  return (
    <section className={cn("py-16 sm:py-24", dark ? "bg-[#07060b]" : "bg-white")}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          className={cn(
            "grid items-center gap-10 lg:grid-cols-2",
            reverse && "lg:[&>*:first-child]:order-2",
          )}
        >
          <div>
            <p
              className={cn(
                "text-xs font-medium tracking-wide uppercase",
                dark ? "text-accent-purple" : "text-accent-purple",
              )}
            >
              {eyebrow}
            </p>
            <h2
              className={cn(
                "mt-2 text-2xl font-semibold tracking-tight whitespace-pre-line sm:text-3xl",
                dark ? "text-white" : "text-neutral-900",
              )}
            >
              {heading}
            </h2>
            <p className={cn("mt-3 max-w-md text-sm", dark ? "text-white/55" : "text-neutral-500")}>
              {description}
            </p>
            <Link
              href={ctaHref}
              className={cn(
                "mt-5 inline-flex items-center gap-1.5 text-sm font-medium",
                dark ? "text-accent-purple hover:text-accent-blue" : "text-accent-purple hover:text-accent-indigo",
              )}
            >
              {cta} <ArrowRight className="size-3.5" />
            </Link>
          </div>
          <div
            className={cn(
              "rounded-2xl border p-4 sm:p-6",
              dark ? "border-white/10 bg-white/[0.02]" : "border-neutral-200 bg-neutral-50",
            )}
          >
            {visual}
          </div>
        </div>
      </div>
    </section>
  );
}
