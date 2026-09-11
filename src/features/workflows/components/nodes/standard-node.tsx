import { Handle, Position, type NodeProps } from "@xyflow/react";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import type { WorkflowNodeData } from "@/types";
import { NodeShell } from "./node-shell";

export function StandardNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as WorkflowNodeData;
  const definition = getNodeDefinition(nodeData.definitionId);
  const status = useWorkflowEditorStore((s) => s.executionStatuses[id]);
  if (!definition) return null;

  const cardFields = definition.fields.filter((field) => field.showOnCard).slice(0, 3);
  const hasValues = cardFields.some((field) => nodeData.values[field.id] !== undefined);

  return (
    <NodeShell
      icon={definition.icon}
      accent={definition.accent}
      label={nodeData.label}
      selected={selected}
      status={status}
    >
      {definition.inputs.length > 0 && <Handle type="target" position={Position.Left} />}
      {definition.outputs.map((output, index) => (
        <Handle
          key={output.id}
          type="source"
          id={output.id}
          position={Position.Right}
          style={definition.outputs.length > 1 ? { top: `${30 + index * 30}%` } : undefined}
        />
      ))}

      {cardFields.length > 0 && (
        <div className="space-y-1 border-t border-border px-2.5 py-2 text-xs">
          {cardFields.map((field) => {
            const value = nodeData.values[field.id];
            return (
              <div key={field.id} className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{field.label}</span>
                <span className="truncate font-medium">
                  {value !== undefined && value !== "" ? String(value) : "—"}
                </span>
              </div>
            );
          })}
          {!hasValues && <p className="text-muted-foreground">Not configured</p>}
        </div>
      )}
    </NodeShell>
  );
}
