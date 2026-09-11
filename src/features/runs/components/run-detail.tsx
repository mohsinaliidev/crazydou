"use client";

import Link from "next/link";
import { ChevronRight, Play } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { MiniWorkflow } from "@/components/shared/mini-workflow";
import { PageHeader } from "@/components/shared/page-header";
import { RunStatus } from "@/components/shared/run-status";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useRun } from "@/features/runs/api/hooks";
import { getWorkflow } from "@/lib/mock/workflows";
import { getNodeDefinition } from "@/lib/mock/node-definitions";

export function RunDetail({ runId }: { runId: string }) {
  const { data: run, isLoading } = useRun(runId);

  if (isLoading) {
    return (
      <div className="space-y-3 p-4 sm:p-6">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!run) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState icon={Play} title="Run not found" description="It may have been deleted or never existed." />
      </div>
    );
  }

  const workflow = getWorkflow(run.workflowId);

  return (
    <div>
      <PageHeader
        title={
          <span className="flex items-center gap-1.5 text-base font-medium">
            <Link href="/runs" className="text-muted-foreground hover:text-foreground">
              Runs
            </Link>
            <ChevronRight className="size-3.5 text-muted-foreground" />
            <span className="font-mono text-sm">{run.id}</span>
          </span>
        }
        description={`${run.workflowName} · triggered by ${run.trigger}`}
        actions={<RunStatus status={run.status} />}
      />

      <div className="space-y-4 p-4 sm:p-6">
        {workflow && (
          <div className="overflow-x-auto rounded-lg border border-border bg-surface p-4">
            <MiniWorkflow nodes={workflow.nodes} edges={workflow.edges} tone="light" />
          </div>
        )}

        <Tabs defaultValue="timeline">
          <TabsList>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="input">Input</TabsTrigger>
            <TabsTrigger value="output">Output</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
            <TabsTrigger value="errors">Errors</TabsTrigger>
          </TabsList>

          <TabsContent value="timeline" className="mt-3">
            <div className="overflow-hidden rounded-lg border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Node</th>
                    <th className="px-3 py-2 font-medium">Status</th>
                    <th className="px-3 py-2 font-medium">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {run.nodeStates.map((state) => {
                    const workflowNode = workflow?.nodes.find((n) => n.id === state.nodeId);
                    const definition = workflowNode ? getNodeDefinition(workflowNode.data.definitionId) : undefined;
                    return (
                      <tr key={state.nodeId}>
                        <td className="px-3 py-2 font-medium">
                          {workflowNode?.data.label ?? definition?.name ?? state.nodeId}
                        </td>
                        <td className="px-3 py-2">
                          <RunStatus status={state.status} />
                        </td>
                        <td className="px-3 py-2 text-muted-foreground">
                          {state.durationMs ? `${(state.durationMs / 1000).toFixed(1)}s` : "—"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="input" className="mt-3">
            <EmptyPanel label="input" />
          </TabsContent>
          <TabsContent value="output" className="mt-3">
            <EmptyPanel label="output" />
          </TabsContent>
          <TabsContent value="logs" className="mt-3">
            <EmptyPanel label="log" />
          </TabsContent>
          <TabsContent value="errors" className="mt-3">
            {run.status === "error" ? (
              <div className="rounded-lg border border-danger/30 bg-danger/5 p-3 text-sm text-danger">
                A step in this run failed. Open the workflow editor and use &quot;Fix with Crazydou&quot; on
                the failed node for suggested next steps.
              </div>
            ) : (
              <EmptyPanel label="error" />
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function EmptyPanel({ label }: { label: string }) {
  return (
    <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
      No {label} data captured for this run yet.
    </p>
  );
}
