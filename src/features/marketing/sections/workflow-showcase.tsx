"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { STUDIO_WORKFLOW_SHOWCASES } from "@/features/marketing/data/studio-workflows";
import { MiniWorkflow } from "@/components/shared/mini-workflow";

export function WorkflowShowcase() {
  const [activeId, setActiveId] = useState(STUDIO_WORKFLOW_SHOWCASES[0].id);
  const active = STUDIO_WORKFLOW_SHOWCASES.find((s) => s.id === activeId) ?? STUDIO_WORKFLOW_SHOWCASES[0];

  return (
    <section className="bg-[#07060b] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            One platform. Every kind of work.
          </h2>
          <p className="mt-2 text-sm text-white/50">
            The same primitives — agents, tools, connectors, approvals — power a different workflow
            for every team.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[280px_1fr]">
          <div className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {STUDIO_WORKFLOW_SHOWCASES.map((studio) => (
              <button
                key={studio.id}
                type="button"
                onClick={() => setActiveId(studio.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors duration-[var(--duration-fast)] lg:shrink",
                  studio.id === activeId
                    ? "border-accent-purple/40 bg-accent-purple/10 text-white"
                    : "border-white/10 bg-white/[0.02] text-white/60 hover:bg-white/[0.05] hover:text-white",
                )}
              >
                <studio.icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap lg:whitespace-normal">{studio.label}</span>
              </button>
            ))}
          </div>

          <div
            key={active.id}
            className="animate-in fade-in-0 slide-in-from-bottom-1 rounded-2xl border border-white/10 bg-white/[0.02] p-5 duration-300 sm:p-8"
          >
            <h3 className="text-lg font-medium text-white sm:text-xl">{active.headline}</h3>
            <p className="mt-1.5 max-w-lg text-sm text-white/50">{active.description}</p>

            <div className="mt-6 overflow-x-auto rounded-xl border border-white/10 bg-black/30 p-4">
              <MiniWorkflow nodes={active.graph.nodes} edges={active.graph.edges} tone="dark" />
            </div>

            <Link
              href={active.studioHref}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent-purple hover:text-accent-blue"
            >
              Explore {active.label} Studio <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
