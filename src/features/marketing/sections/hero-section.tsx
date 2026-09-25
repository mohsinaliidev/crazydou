"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { Button } from "@/components/ui/button";
import { heroIntro } from "@/lib/gsap/animations";
import { AgentRouterGraphic } from "@/features/marketing/graphics/agent-router-graphic";
import { CrazydouPrompt } from "@/features/marketing/components/crazydou-prompt";

export function HeroSection() {
  const scope = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!scope.current) return;
      heroIntro(scope.current);
    },
    { scope },
  );

  return (
    <section
      ref={scope}
      className="relative overflow-hidden bg-background pb-20 pt-16 sm:pb-28 sm:pt-20"
    >
      {/* Background: radial glow + faint grid, no heavy effects */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 50% at 50% 0%, rgba(124,58,237,0.16), transparent 70%), radial-gradient(40% 40% at 85% 15%, rgba(236,72,153,0.13), transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(124,58,237,0.13) 1px, transparent 1px), linear-gradient(to bottom, rgba(236,72,153,0.11) 1px, transparent 1px)",
          backgroundSize: "52px 52px",
          maskImage: "radial-gradient(60% 60% at 50% 20%, black, transparent)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="hero-badge mx-auto mb-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground shadow-sm">
          <Compass className="size-3" /> Self-hosted, no per-request limits
        </div>
        <h1 className="text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">
          <span className="hero-line block">SEO and social content,</span>
          <span className="hero-line block">
            actually{" "}
            <span className="bg-gradient-to-r from-accent-purple via-accent-blue to-accent-cyan bg-clip-text font-mono font-medium text-transparent italic">
              automated
            </span>
            .
          </span>
        </h1>
        <p className="hero-description mx-auto mt-4 max-w-xl text-sm text-muted-foreground sm:text-base">
          Crazydou crawls your site, expands and clusters keywords, and generates captions, images
          and voice-overs — with a chat assistant alongside it — all running on models you host
          yourself.
        </p>

        <div className="hero-cta mt-7 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            size="lg"
            className="gap-1.5 bg-gradient-to-r from-accent-purple to-accent-blue px-5 text-white transition-transform duration-[var(--duration-fast)] hover:-translate-y-0.5 hover:opacity-95"
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Start Building <ArrowRight className="size-4" />
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="border-border bg-surface text-foreground hover:bg-surface-hover"
            nativeButton={false}
            render={<Link href="/seo" />}
          >
            Explore SEO Studio
          </Button>
        </div>

        <CrazydouPrompt className="mt-10" />
      </div>

      <div className="relative mx-auto mt-16 max-w-3xl px-4 sm:px-6">
        <AgentRouterGraphic />
      </div>
    </section>
  );
}
