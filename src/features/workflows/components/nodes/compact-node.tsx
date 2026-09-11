import { Handle, Position, type NodeProps } from "@xyflow/react";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import type { WorkflowNodeData } from "@/types";
import { NodeShell } from "./node-shell";

export function CompactNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as WorkflowNodeData;
  const definition = getNodeDefinition(nodeData.definitionId);
  const status = useWorkflowEditorStore((s) => s.executionStatuses[id]);
  if (!definition) return null;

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
    </NodeShell>
  );
}
