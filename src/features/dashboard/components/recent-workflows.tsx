"use client";

import Link from "next/link";
import { Boxes } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { MiniWorkflow } from "@/components/shared/mini-workflow";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useWorkflow, useWorkflows } from "@/features/workflows/api/hooks";
import type { WorkflowSummary } from "@/types";

export function RecentWorkflows() {
  const { data, isLoading } = useWorkflows();

  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-medium">Recent workflows</h2>
        <Link href="/automations" className="text-xs text-muted-foreground hover:text-foreground">
          View all
        </Link>
      </header>
      <div className="divide-y divide-border">
        {isLoading &&
          Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="px-4 py-2.5">
              <Skeleton className="h-4 w-40" />
            </div>
          ))}
        {!isLoading && data?.length === 0 && (
          <div className="p-4">
            <EmptyState icon={Boxes} title="No workflows yet" />
          </div>
        )}
        {data?.slice(0, 4).map((workflow) => (
          <RecentWorkflowRow key={workflow.id} workflow={workflow} />
        ))}
      </div>
    </section>
  );
}

function RecentWorkflowRow({ workflow }: { workflow: WorkflowSummary }) {
  const { data: record } = useWorkflow(workflow.id);

  return (
    <Link
      href={`/automations/${workflow.id}`}
      className="block px-4 py-2.5 text-sm transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="truncate font-medium">{workflow.name}</p>
        <StatusBadge
          label={workflow.status}
          tone={workflow.status === "active" ? "success" : "neutral"}
        />
      </div>
      {record ? (
        <div className="dashboard-mini-flow mt-1.5 min-w-0 overflow-hidden">
          <MiniWorkflow
            nodes={record.nodes.slice(0, 4)}
            edges={[]}
            tone="light"
            className="text-xs text-foreground [&_.workflow-arrow]:!size-3.5 [&_.workflow-arrow]:!text-foreground/30 [&_.workflow-pill]:!border-border [&_.workflow-pill]:!bg-surface-hover [&_.workflow-pill]:!text-foreground [&_.workflow-pill_svg]:!size-2.5"
          />
        </div>
      ) : (
        <p className="truncate text-xs text-muted-foreground">{workflow.folder}</p>
      )}
    </Link>
  );
}
