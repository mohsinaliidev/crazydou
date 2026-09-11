import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ADMIN_CONNECTOR_HEALTH } from "@/lib/mock/admin";

const TONE = { healthy: "success", degraded: "warning", down: "danger", not_used: "neutral" } as const;

export const metadata: Metadata = { title: "Admin · Connectors" };

export default function AdminConnectorsPage() {
  return (
    <div>
      <PageHeader title="Connectors" description="Connector health across the platform. No credentials are shown here." />
      <div className="p-4 sm:p-6">
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Provider</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Usage (24h)</TableHead>
                <TableHead>Failure rate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ADMIN_CONNECTOR_HEALTH.map((connector) => (
                <TableRow key={connector.connectorId}>
                  <TableCell className="font-medium">{connector.name}</TableCell>
                  <TableCell>
                    <StatusBadge label={connector.status.replace("_", " ")} tone={TONE[connector.status]} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{connector.usage24h}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {(connector.failureRate * 100).toFixed(1)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
