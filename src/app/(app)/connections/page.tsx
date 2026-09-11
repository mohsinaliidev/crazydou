"use client";

import { Plug } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useConnections } from "@/features/connections/api/hooks";

const TONE = {
  connected: "success",
  mock: "info",
  not_configured: "neutral",
  requires_approval: "warning",
  error: "danger",
} as const;

const LABEL = {
  connected: "Connected",
  mock: "Mock",
  not_configured: "Not configured",
  requires_approval: "Requires approval",
  error: "Error",
} as const;

export default function ConnectionsPage() {
  const { data, isLoading } = useConnections();

  return (
    <div>
      <PageHeader title="Connections" description="Accounts connected to this workspace. Secrets are never shown or stored here." />
      <div className="p-4 sm:p-6">
        {isLoading && (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        )}
        {!isLoading && data?.length === 0 && <EmptyState icon={Plug} title="No connections yet" />}
        {data && data.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Connector</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Capabilities</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((connection) => (
                  <TableRow key={connection.id}>
                    <TableCell className="font-medium">{connection.connectorName}</TableCell>
                    <TableCell className="text-muted-foreground">{connection.name}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {connection.capabilities.length > 0 ? connection.capabilities.join(", ") : "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={LABEL[connection.status]} tone={TONE[connection.status]} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {new Date(connection.updatedAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
