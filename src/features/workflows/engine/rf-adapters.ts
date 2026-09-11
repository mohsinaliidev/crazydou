import type { Edge, Node } from "@xyflow/react";
import type { WorkflowEdgeRecord, WorkflowNodeData, WorkflowNodeRecord } from "@/types";

export function toRfNodes(records: WorkflowNodeRecord[]): Node<WorkflowNodeData>[] {
  return records.map((record) => ({
    id: record.id,
    type: record.type,
    position: record.position,
    data: record.data,
  }));
}

export function toRfEdges(records: WorkflowEdgeRecord[]): Edge[] {
  return records.map((record) => ({
    id: record.id,
    source: record.source,
    target: record.target,
    label: record.label,
    sourceHandle: record.sourceHandle,
    targetHandle: record.targetHandle,
    style: { stroke: "var(--border-strong)" },
    labelStyle: { fill: "var(--muted-foreground)", fontSize: 11 },
  }));
}

export function fromRfNodes(nodes: Node<WorkflowNodeData>[]): WorkflowNodeRecord[] {
  return nodes.map((node) => ({
    id: node.id,
    type: node.type ?? "standard",
    position: node.position,
    data: node.data,
  }));
}

export function fromRfEdges(edges: Edge[]): WorkflowEdgeRecord[] {
  return edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: typeof edge.label === "string" ? edge.label : undefined,
    sourceHandle: edge.sourceHandle ?? undefined,
    targetHandle: edge.targetHandle ?? undefined,
  }));
}
