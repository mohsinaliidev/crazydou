import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Bot, Brain, Wrench } from "lucide-react";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { AGENTS } from "@/lib/mock/agents";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import type { WorkflowNodeData } from "@/types";
import { NodeShell } from "./node-shell";

export function AgentNode({ id, data, selected }: NodeProps) {
  const nodeData = data as unknown as WorkflowNodeData;
  const definition = getNodeDefinition(nodeData.definitionId);
  const status = useWorkflowEditorStore((s) => s.executionStatuses[id]);
  if (!definition) return null;

  const agentId = nodeData.values.agentId as string | undefined;
  const agent = AGENTS.find((candidate) => candidate.id === agentId);
  const model = (nodeData.values.model as string | undefined) ?? agent?.primaryModel;

  return (
    <div>
      <NodeShell
        icon={definition.icon}
        accent={definition.accent}
        label={agent?.name ?? nodeData.label}
        selected={selected}
        status={status}
      >
        {definition.inputs.length > 0 && <Handle type="target" position={Position.Left} />}
        {definition.outputs.map((output) => (
          <Handle key={output.id} type="source" id={output.id} position={Position.Right} />
        ))}
        <div className="space-y-1 border-t border-border px-2.5 py-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Bot className="size-3" /> Model
            </span>
            <span className="truncate font-medium">{model ?? "Not set"}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Wrench className="size-3" /> Tools
            </span>
            <span className="font-medium">{agent?.tools.length ?? 0}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Brain className="size-3" /> Memory
            </span>
            <span className="font-medium capitalize">{agent?.memory ?? "none"}</span>
          </div>
        </div>
      </NodeShell>
      {/* Dependency sub-node: model, drawn below via a dashed connector look */}
      <div className="mx-auto mt-1 w-fit rounded border border-dashed border-border px-2 py-0.5 text-center text-[10px] text-muted-foreground">
        Model · {model ?? "unset"}
      </div>
    </div>
  );
}
