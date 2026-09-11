"use client";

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
import { useModels } from "@/features/agents/api/hooks";

const TONE = { connected: "success", mock: "info", not_configured: "neutral", error: "danger" } as const;

export default function ModelsPage() {
  const { data, isLoading } = useModels();

  return (
    <div>
      <PageHeader title="Models" description="Model providers available to agents and workflow nodes." />
      <div className="p-4 sm:p-6">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : (
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Model</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Capabilities</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Latency</TableHead>
                  <TableHead>Cost / 1K tokens</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.map((model) => (
                  <TableRow key={model.id}>
                    <TableCell className="font-medium">{model.name}</TableCell>
                    <TableCell className="text-muted-foreground capitalize">
                      {model.provider.replace(/_/g, " ")}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {model.capabilities.join(", ")}
                    </TableCell>
                    <TableCell>
                      <StatusBadge label={model.status.replace("_", " ")} tone={TONE[model.status]} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {model.latencyMs ? `${model.latencyMs}ms` : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {model.costPer1kTokens !== undefined ? `$${model.costPer1kTokens.toFixed(3)}` : "—"}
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
