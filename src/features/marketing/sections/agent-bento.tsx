"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { scrollRevealCards } from "@/lib/gsap/animations";
import {
  AgentDependencyGraphic,
  ApprovalFlowGraphic,
  ModelBadgeRow,
} from "@/features/marketing/graphics/agent-feature-graphics";

export function AgentBento() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!scope.current) return;
      scrollRevealCards(scope.current, ".bento-card");
    },
    { scope },
  );

  return (
    <section className="bg-background py-16 sm:py-24">
      <div ref={scope} className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Build AI agents you can actually understand.
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Connect models, tools, memory and knowledge while keeping every important decision
            visible.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          <div className="bento-card rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-2">
            <h3 className="text-base font-medium text-foreground">
              Build complex AI without getting boxed in.
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Create multi-agent systems, connect tools, and switch models without rebuilding your
              workflows.
            </p>
            <AgentDependencyGraphic />
          </div>

          <div className="bento-card rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h3 className="text-base font-medium text-foreground">Keep people in control.</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Combine AI reasoning with approvals, policies, and structured outputs.
            </p>
            <ApprovalFlowGraphic />
          </div>

          <div className="bento-card rounded-2xl border border-border bg-surface p-6 shadow-sm lg:col-span-3">
            <h3 className="text-base font-medium text-foreground">Use the model that fits the job.</h3>
            <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
              Local or hosted, general or specialized — swap models per agent without touching the
              workflow around them.
            </p>
            <ModelBadgeRow />
          </div>
        </div>
      </div>
    </section>
  );
}
