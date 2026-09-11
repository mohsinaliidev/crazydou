import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WORKFLOWS } from "@/lib/mock/workflows";
import { MiniWorkflow } from "@/components/shared/mini-workflow";

export function TemplateRail() {
  return (
    <section className="border-t border-white/5 bg-[#07060b] py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Start from a real workflow.
            </h2>
            <p className="mt-2 text-sm text-white/50">
              Every template is a working automation — not a static screenshot.
            </p>
          </div>
          <Link
            href="/community"
            className="flex items-center gap-1.5 text-sm font-medium text-accent-purple hover:text-accent-blue"
          >
            Browse all templates <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-3">
          {WORKFLOWS.map((workflow) => (
            <div
              key={workflow.id}
              className="w-[300px] shrink-0 snap-start rounded-2xl border border-white/10 bg-white/[0.02] p-5"
            >
              <p className="text-sm font-medium text-white">{workflow.name}</p>
              <p className="mt-1 line-clamp-2 text-xs text-white/45">{workflow.description}</p>
              <div className="mt-4 overflow-x-hidden rounded-lg border border-white/10 bg-black/30 p-3">
                <MiniWorkflow
                  nodes={workflow.nodes.slice(0, 3)}
                  edges={workflow.edges.filter((e) =>
                    workflow.nodes.slice(0, 3).some((n) => n.id === e.target),
                  )}
                  tone="dark"
                  className="text-[10px]"
                />
              </div>
              <div className="mt-4 flex items-center gap-3 text-xs">
                <Link href={`/automations/${workflow.id}`} className="font-medium text-accent-purple hover:text-accent-blue">
                  Preview
                </Link>
                <Link href={`/automations/${workflow.id}`} className="text-white/50 hover:text-white">
                  Use Template
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
