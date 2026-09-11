"use client";

import { Bot, Brain, Wrench } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAgents } from "@/features/agents/api/hooks";

export function AgentsList() {
  const { data, isLoading } = useAgents();

  return (
    <div>
      <PageHeader title="Agents" description="Configured Crazydou agents available across studios and workflows." />
      <div className="p-4 sm:p-6">
        {isLoading && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        )}
        {!isLoading && data?.length === 0 && <EmptyState icon={Bot} title="No agents yet" />}
        {data && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.map((agent) => (
              <div key={agent.id} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex size-7 items-center justify-center rounded-md bg-accent-purple/15 text-accent-purple">
                      <Bot className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-sm font-medium">{agent.name}</p>
                      <p className="text-xs text-muted-foreground">{agent.role}</p>
                    </div>
                  </div>
                  <StatusBadge
                    label={agent.status}
                    tone={agent.status === "ready" ? "success" : "neutral"}
                  />
                </div>
                <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Brain className="size-3" /> {agent.primaryModel}
                  </span>
                  <span className="flex items-center gap-1">
                    <Wrench className="size-3" /> {agent.tools.length} tools
                  </span>
                </div>
                {agent.recentActivity && (
                  <p className="mt-2 text-xs text-muted-foreground">{agent.recentActivity}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
