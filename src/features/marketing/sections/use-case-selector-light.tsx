"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { STUDIO_WORKFLOW_SHOWCASES } from "@/features/marketing/data/studio-workflows";
import { MiniWorkflow } from "@/components/shared/mini-workflow";

export function UseCaseSelectorLight() {
  const [activeId, setActiveId] = useState(STUDIO_WORKFLOW_SHOWCASES[0].id);
  const active = STUDIO_WORKFLOW_SHOWCASES.find((s) => s.id === activeId) ?? STUDIO_WORKFLOW_SHOWCASES[0];

  return (
    <section className="bg-white py-16 text-neutral-900 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          What do you want Crazydou to handle?
        </h2>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {STUDIO_WORKFLOW_SHOWCASES.map((studio) => (
            <button
              key={studio.id}
              type="button"
              onClick={() => setActiveId(studio.id)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all duration-[var(--duration-fast)]",
                studio.id === activeId
                  ? "border-accent-purple bg-accent-purple/5 text-accent-purple shadow-[0_0_0_3px_rgba(124,58,237,0.12)]"
                  : "border-neutral-200 text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50",
              )}
            >
              <studio.icon className="size-3.5" aria-hidden="true" />
              {studio.label}
            </button>
          ))}
          <Link
            href="/automations"
            className="flex items-center gap-2 rounded-full border border-dashed border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-500 hover:border-neutral-400 hover:text-neutral-700"
          >
            <Sparkles className="size-3.5" /> Build Your Own
          </Link>
        </div>

        <div
          key={active.id}
          className="animate-in fade-in-0 slide-in-from-bottom-1 mt-8 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 text-left duration-300 sm:p-8"
        >
          <h3 className="text-lg font-medium">{active.headline}</h3>
          <p className="mt-1.5 max-w-lg text-sm text-neutral-500">{active.description}</p>
          <div className="mt-5 overflow-x-auto rounded-xl border border-neutral-200 bg-white p-4">
            <MiniWorkflow nodes={active.graph.nodes} edges={active.graph.edges} tone="light" />
          </div>
        </div>
      </div>
    </section>
  );
}
