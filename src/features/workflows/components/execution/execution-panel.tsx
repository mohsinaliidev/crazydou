"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { RunStatus } from "@/components/shared/run-status";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import type { WorkflowNodeRecord } from "@/types";

const TABS = ["Timeline", "Input", "Output", "Logs", "Variables", "Agent Trace", "Cost"] as const;

export function ExecutionPanel({ nodes }: { nodes: WorkflowNodeRecord[] }) {
  const isOpen = useWorkflowEditorStore((s) => s.isExecutionPanelOpen);
  const toggle = useWorkflowEditorStore((s) => s.toggleExecutionPanel);
  const statuses = useWorkflowEditorStore((s) => s.executionStatuses);
  const isRunning = useWorkflowEditorStore((s) => s.isRunning);

  return (
    <div className="flex flex-col border-t border-border bg-surface">
      <button
        type="button"
        onClick={toggle}
        className="flex items-center justify-between px-3 py-1.5 text-xs font-medium text-muted-foreground"
      >
        <span className="flex items-center gap-1.5">
          Execution {isRunning && <RunStatus status="running" />}
        </span>
        {isOpen ? <ChevronDown className="size-3.5" /> : <ChevronUp className="size-3.5" />}
      </button>
      {isOpen && (
        <Tabs defaultValue="Timeline" className="h-48 min-h-0">
          <TabsList className="mx-2 justify-start gap-1 bg-transparent p-0">
            {TABS.map((tab) => (
              <TabsTrigger key={tab} value={tab} className="text-xs">
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value="Timeline" className="h-full overflow-y-auto px-3 pb-3">
            {nodes.length === 0 ? (
              <p className="pt-6 text-center text-xs text-muted-foreground">Nothing to run yet.</p>
            ) : (
              <ol className="space-y-1.5 pt-2">
                {nodes.map((node) => {
                  const definition = getNodeDefinition(node.data.definitionId);
                  const status = statuses[node.id] ?? "idle";
                  return (
                    <li
                      key={node.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border px-2.5 py-1.5 text-xs"
                    >
                      <span className="font-medium">{node.data.label}</span>
                      <span className="text-muted-foreground">{definition?.name}</span>
                      <RunStatus status={status} />
                    </li>
                  );
                })}
              </ol>
            )}
          </TabsContent>
          {TABS.filter((tab) => tab !== "Timeline").map((tab) => (
            <TabsContent key={tab} value={tab} className="h-full overflow-y-auto px-3 pb-3">
              <p className="pt-6 text-center text-xs text-muted-foreground">
                No {tab.toLowerCase()} data for this run yet.
              </p>
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
