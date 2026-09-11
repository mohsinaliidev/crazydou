"use client";

import { useMemo, useState } from "react";
import { Plug, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { renderIcon } from "@/lib/icon-registry";
import { NODE_CATEGORY_LABELS } from "@/lib/mock/node-definitions";
import { useConnectors } from "@/features/connections/api/hooks";
import type { ConnectorManifest } from "@/types";

const TONE = {
  available: "success",
  mock: "info",
  requires_config: "warning",
  coming_soon: "neutral",
} as const;

function AppCard({ connector }: { connector: ConnectorManifest }) {
  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-md bg-muted text-muted-foreground">
          {renderIcon(connector.icon, { className: "size-3.5" })}
        </span>
        <p className="truncate text-sm font-medium">{connector.name}</p>
      </div>
      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{connector.description}</p>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-[11px] text-muted-foreground">
          {NODE_CATEGORY_LABELS[connector.category] ?? connector.category}
        </span>
        <StatusBadge label={connector.status.replace("_", " ")} tone={TONE[connector.status]} />
      </div>
    </div>
  );
}

export default function AppsPage() {
  const { data, isLoading } = useConnectors();
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => (data ?? []).filter((connector) => connector.name.toLowerCase().includes(search.toLowerCase())),
    [data, search],
  );

  return (
    <div>
      <PageHeader title="Apps" description="Connectors available across Crazydou — workflow nodes, agent tools, and integrations.">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search apps…"
            className="pl-8"
          />
        </div>
      </PageHeader>
      <div className="p-4 sm:p-6">
        {isLoading && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        )}
        {!isLoading && filtered.length === 0 && <EmptyState icon={Plug} title="No apps found" />}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((connector) => (
            <AppCard key={connector.id} connector={connector} />
          ))}
        </div>
      </div>
    </div>
  );
}
