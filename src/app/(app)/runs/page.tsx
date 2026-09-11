"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Play } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { RunStatus } from "@/components/shared/run-status";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRuns } from "@/features/runs/api/hooks";
import { WORKFLOWS } from "@/lib/mock/workflows";
import type { ExecutionStatus } from "@/types";

const STATUS_FILTERS: ExecutionStatus[] = ["success", "error", "running", "waiting", "cancelled"];

export default function RunsPage() {
  const { data, isLoading } = useRuns();
  const [status, setStatus] = useState<string>("all");

  const filtered = useMemo(
    () => (data ?? []).filter((run) => status === "all" || run.status === status),
    [data, status],
  );

  return (
    <div>
      <PageHeader title="Runs" description="Execution history across every automation in this workspace.">
        <Select value={status} onValueChange={(value) => setStatus(value ?? "all")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUS_FILTERS.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </PageHeader>
      <div className="p-4 sm:p-6">
        {isLoading && (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        )}
        {!isLoading && filtered.length === 0 && <EmptyState icon={Play} title="No runs found" />}
        {filtered.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Run</TableHead>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Environment</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Owner</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((run) => {
                  const workflow = WORKFLOWS.find((w) => w.id === run.workflowId);
                  return (
                    <TableRow key={run.id} className="cursor-pointer">
                      <TableCell className="font-mono text-xs">
                        <Link href={`/runs/${run.id}`} className="text-accent-purple hover:underline">
                          {run.id}
                        </Link>
                      </TableCell>
                      <TableCell className="font-medium">
                        {workflow ? (
                          <Link href={`/automations/${workflow.id}`} className="hover:underline">
                            {run.workflowName}
                          </Link>
                        ) : (
                          run.workflowName
                        )}
                      </TableCell>
                      <TableCell>
                        <RunStatus status={run.status} />
                      </TableCell>
                      <TableCell className="text-muted-foreground">{run.trigger}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {workflow?.status === "active" ? "Production" : "Draft"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(run.startedAt).toLocaleString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {run.durationMs ? `${(run.durationMs / 1000).toFixed(1)}s` : "—"}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{run.owner}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
