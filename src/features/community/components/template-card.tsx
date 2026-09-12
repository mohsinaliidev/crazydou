import Link from "next/link";
import { MiniWorkflow } from "@/components/shared/mini-workflow";
import { StatusBadge } from "@/components/shared/status-badge";
import type { WorkflowRecord } from "@/types";

export function TemplateCard({ workflow }: { workflow: WorkflowRecord }) {
  return (
    <div className="group/flow flex w-[300px] shrink-0 flex-col rounded-lg border border-border bg-surface p-4 transition-colors duration-[var(--duration-normal)] hover:border-accent-purple/30">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium">{workflow.name}</p>
        <StatusBadge label={workflow.folder} tone="neutral" />
      </div>
      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{workflow.description}</p>
      <div className="mt-3 overflow-x-hidden rounded-md border border-border bg-background p-2.5">
        <MiniWorkflow
          nodes={workflow.nodes.slice(0, 3)}
          edges={[]}
          tone="light"
          className="text-[10px]"
          animateReveal
        />
      </div>
      <div className="mt-3 flex items-center gap-3 text-xs">
        <Link href={`/automations/${workflow.id}`} className="font-medium text-accent-purple hover:underline">
          Preview
        </Link>
        <Link href={`/automations/${workflow.id}`} className="text-muted-foreground hover:text-foreground">
          Use Template
        </Link>
      </div>
    </div>
  );
}
