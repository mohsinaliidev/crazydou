"use client";

import { Loader2, Plug, RefreshCw, Trash2, Zap } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { renderIcon } from "@/lib/icon-registry";
import {
  useConnections,
  useConnectors,
  useDeleteConnection,
  useReconnectConnection,
  useTestConnection,
} from "@/features/connections/api/hooks";
import type { ConnectionStatus } from "@/types";

const TONE: Record<ConnectionStatus, "success" | "info" | "neutral" | "warning" | "danger"> = {
  connected: "success",
  mock: "info",
  not_configured: "neutral",
  requires_approval: "warning",
  error: "danger",
};

const LABEL: Record<ConnectionStatus, string> = {
  connected: "Connected",
  mock: "Connected (demo)",
  not_configured: "Not connected",
  requires_approval: "Expired — needs reconnect",
  error: "Error",
};

export function ConnectionsManager() {
  const { data: connections, isLoading } = useConnections();
  const { data: connectors } = useConnectors();
  const testConnection = useTestConnection();
  const reconnectConnection = useReconnectConnection();
  const deleteConnection = useDeleteConnection();

  const iconByConnector = new Map((connectors ?? []).map((c) => [c.id, c.icon]));

  return (
    <div>
      <PageHeader
        title="Connections"
        description="Accounts connected to this workspace. Secrets are never shown or stored here."
      />
      <div className="p-4 sm:p-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : !connections || connections.length === 0 ? (
          <EmptyState icon={Plug} title="No connections yet" />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {connections.map((connection) => {
              const iconName = iconByConnector.get(connection.connectorId) ?? "Plug";
              const needsReconnect = connection.status === "requires_approval" || connection.status === "error" || connection.status === "not_configured";
              const isTesting = testConnection.isPending && testConnection.variables === connection.id;
              const isReconnecting = reconnectConnection.isPending && reconnectConnection.variables === connection.id;

              return (
                <div key={connection.id} className="flex flex-col gap-3 rounded-lg border border-border bg-surface p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
                        {renderIcon(iconName, { className: "size-4" })}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{connection.connectorName}</p>
                        <p className="truncate text-xs text-muted-foreground">{connection.name}</p>
                      </div>
                    </div>
                    <StatusBadge label={LABEL[connection.status]} tone={TONE[connection.status]} />
                  </div>

                  <p className="text-xs text-muted-foreground">
                    {connection.capabilities.length > 0 ? connection.capabilities.join(", ") : "No capabilities configured"}
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-muted-foreground">
                      Updated {new Date(connection.updatedAt).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-1">
                      {!needsReconnect && (
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Test ${connection.connectorName} connection`}
                          onClick={() => testConnection.mutate(connection.id)}
                          disabled={isTesting}
                        >
                          {isTesting ? <Loader2 className="size-3.5 animate-spin" /> : <Zap className="size-3.5" />}
                        </Button>
                      )}
                      {needsReconnect && (
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-label={`Reconnect ${connection.connectorName}`}
                          onClick={() => reconnectConnection.mutate(connection.id)}
                          disabled={isReconnecting}
                        >
                          {isReconnecting ? <Loader2 className="size-3.5 animate-spin" /> : <RefreshCw className="size-3.5" />}
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Delete ${connection.connectorName} connection`}
                        onClick={() => deleteConnection.mutate(connection.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
