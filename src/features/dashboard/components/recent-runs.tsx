"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { RunStatus } from "@/components/shared/run-status";
import { Skeleton } from "@/components/ui/skeleton";
import { useRuns } from "@/features/runs/api/hooks";

export function RecentRuns() {
  const { data, isLoading } = useRuns();

  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-medium">Recent runs</h2>
        <Link href="/runs" className="text-xs text-muted-foreground hover:text-foreground">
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
            <EmptyState icon={Play} title="No runs yet" />
          </div>
        )}
        {data?.slice(0, 5).map((run) => (
          <Link
            key={run.id}
            href={`/runs/${run.id}`}
            className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{run.workflowName}</p>
              <p className="truncate text-xs text-muted-foreground">{run.trigger}</p>
            </div>
            <RunStatus status={run.status} />
          </Link>
        ))}
      </div>
    </section>
  );
}
