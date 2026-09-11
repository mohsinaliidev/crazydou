"use client";

import Link from "next/link";
import { Plug } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useConnections } from "@/features/connections/api/hooks";

const TONE = {
  connected: "success",
  mock: "info",
  not_configured: "neutral",
  requires_approval: "warning",
  error: "danger",
} as const;

export function RecentConnections() {
  const { data, isLoading } = useConnections();

  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-medium">Connected apps</h2>
        <Link href="/connections" className="text-xs text-muted-foreground hover:text-foreground">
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
            <EmptyState icon={Plug} title="No connections yet" />
          </div>
        )}
        {data?.slice(0, 5).map((connection) => (
          <div key={connection.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{connection.connectorName}</p>
              <p className="truncate text-xs text-muted-foreground">{connection.name}</p>
            </div>
            <StatusBadge label={connection.status.replace("_", " ")} tone={TONE[connection.status]} />
          </div>
        ))}
      </div>
    </section>
  );
}
