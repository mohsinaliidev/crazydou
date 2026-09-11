"use client";

import Link from "next/link";
import { Bot } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgents } from "@/features/agents/api/hooks";

export function RecentAgents() {
  const { data, isLoading } = useAgents();

  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-medium">Active agents</h2>
        <Link href="/agents" className="text-xs text-muted-foreground hover:text-foreground">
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
            <EmptyState icon={Bot} title="No agents yet" />
          </div>
        )}
        {data?.slice(0, 5).map((agent) => (
          <Link
            key={agent.id}
            href="/agents"
            className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{agent.name}</p>
              <p className="truncate text-xs text-muted-foreground">{agent.role}</p>
            </div>
            <StatusBadge label={agent.status} tone={agent.status === "ready" ? "success" : "neutral"} />
          </Link>
        ))}
      </div>
    </section>
  );
}
