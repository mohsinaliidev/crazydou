"use client";

import { renderIcon } from "@/lib/icon-registry";
import { RunStatus } from "@/components/shared/run-status";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ExecutionPanel } from "@/features/workflows/components/execution/execution-panel";
import { Inspector } from "@/features/workflows/components/inspector/inspector";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { ACCENT_CLASSES } from "@/features/workflows/components/nodes/node-shell";
import type { WorkflowNodeRecord } from "@/types";

/**
 * Mobile-adapted workflow editor: React Flow's drag/zoom canvas is not
 * usable on a phone-sized touch screen, so mobile gets a step list +
 * bottom-sheet node editor instead of the desktop canvas.
 */
export function MobileWorkflowView({
  nodes,
  onChangeLabel,
  onChangeField,
}: {
  nodes: WorkflowNodeRecord[];
  onChangeLabel: (label: string) => void;
  onChangeField: (fieldId: string, value: string | number | boolean | string[]) => void;
}) {
  const selectedNodeId = useWorkflowEditorStore((s) => s.selectedNodeId);
  const selectNode = useWorkflowEditorStore((s) => s.selectNode);
  const executionStatuses = useWorkflowEditorStore((s) => s.executionStatuses);

  const selectedNode = nodes.find((node) => node.id === selectedNodeId);

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <ol className="flex-1 space-y-2 p-3">
        {nodes.map((node, index) => {
          const definition = getNodeDefinition(node.data.definitionId);
          const status = executionStatuses[node.id];
          return (
            <li key={node.id}>
              <button
                type="button"
                onClick={() => selectNode(node.id)}
                className="flex w-full items-center gap-3 rounded-lg border border-border bg-surface p-3 text-left transition-colors duration-[var(--duration-fast)] active:bg-surface-hover"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-medium text-muted-foreground">
                  {index + 1}
                </span>
                {definition && (
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-md ${ACCENT_CLASSES[definition.accent]}`}>
                    {renderIcon(definition.icon, { className: "size-4" })}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{node.data.label}</p>
                  <p className="truncate text-xs text-muted-foreground">{definition?.name ?? node.data.definitionId}</p>
                </div>
                {status && status !== "idle" && <RunStatus status={status} showLabel={false} />}
              </button>
            </li>
          );
        })}
      </ol>

      <ExecutionPanel nodes={nodes} />

      <Sheet open={Boolean(selectedNode)} onOpenChange={(open) => !open && selectNode(null)}>
        <SheetContent side="bottom" className="h-[85vh] p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>{selectedNode?.data.label ?? "Configure step"}</SheetTitle>
          </SheetHeader>
          <Inspector node={selectedNode} onChangeLabel={onChangeLabel} onChangeField={onChangeField} />
        </SheetContent>
      </Sheet>
    </div>
  );
}
