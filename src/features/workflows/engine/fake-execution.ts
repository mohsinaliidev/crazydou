import { getNodeDefinition } from "@/lib/mock/node-definitions";
import type { ExecutionStatus, NodeDefinition, WorkflowEdgeRecord, WorkflowNodeRecord } from "@/types";

interface FakeExecutionCallbacks {
  onNodeStatus: (nodeId: string, status: ExecutionStatus) => void;
  onNodeOutput?: (nodeId: string, output: unknown) => void;
  onComplete: () => void;
}

/** A plausible-looking output payload per node category — Phase 2 fake execution. */
function generateMockOutput(definition: NodeDefinition, label: string): unknown {
  const completedAt = new Date().toISOString();
  switch (definition.category) {
    case "seo":
      return {
        completedAt,
        items: [
          { keyword: "ai workflow automation", volume: 8100, difficulty: "Medium" },
          { keyword: "workflow builder for teams", volume: 1900, difficulty: "Low" },
        ],
      };
    case "ai":
      return { completedAt, summary: `${label} produced a draft output.`, tokensUsed: 842 };
    case "media":
      return { completedAt, assetUrl: "(mock) generated-asset.png", format: "png" };
    case "human":
      return { completedAt, decision: "approved", by: "Abdullah Azam" };
    case "data":
      return { completedAt, rows: 12, status: "ok" };
    default:
      return { completedAt, status: "ok" };
  }
}

/** Groups nodes into levels by graph depth so parallel branches "run" together. */
function levelsFromGraph(
  nodes: WorkflowNodeRecord[],
  edges: WorkflowEdgeRecord[],
): WorkflowNodeRecord[][] {
  const depth = new Map<string, number>();
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const incoming = new Map<string, string[]>();

  nodes.forEach((node) => incoming.set(node.id, []));
  edges.forEach((edge) => {
    incoming.get(edge.target)?.push(edge.source);
  });

  function resolveDepth(id: string): number {
    if (depth.has(id)) return depth.get(id)!;
    const parents = incoming.get(id) ?? [];
    const value = parents.length === 0 ? 0 : Math.max(...parents.map(resolveDepth)) + 1;
    depth.set(id, value);
    return value;
  }

  nodes.forEach((node) => resolveDepth(node.id));

  const levels: WorkflowNodeRecord[][] = [];
  nodes.forEach((node) => {
    const level = depth.get(node.id) ?? 0;
    levels[level] = levels[level] ?? [];
    levels[level].push(byId.get(node.id)!);
  });
  return levels.filter(Boolean);
}

/**
 * Phase 1 execution simulator — no real backend run. Steps nodes through
 * queued → running → success/waiting_approval in graph order, level by
 * level. Returns a cancel function.
 */
export function runFakeExecution(
  nodes: WorkflowNodeRecord[],
  edges: WorkflowEdgeRecord[],
  callbacks: FakeExecutionCallbacks,
): () => void {
  const levels = levelsFromGraph(nodes, edges);
  let cancelled = false;
  const timers: ReturnType<typeof setTimeout>[] = [];

  function schedule(fn: () => void, ms: number) {
    const timer = setTimeout(() => {
      if (!cancelled) fn();
    }, ms);
    timers.push(timer);
  }

  let elapsed = 0;
  levels.forEach((level) => {
    level.forEach((node) => schedule(() => callbacks.onNodeStatus(node.id, "queued"), elapsed));
    elapsed += 150;
    level.forEach((node) => schedule(() => callbacks.onNodeStatus(node.id, "running"), elapsed));
    elapsed += 550 + Math.random() * 400;
    level.forEach((node) => {
      const definition = getNodeDefinition(node.data.definitionId);
      const finalStatus: ExecutionStatus =
        definition?.executionType === "approval" ? "waiting_approval" : "success";
      schedule(() => {
        callbacks.onNodeStatus(node.id, finalStatus);
        if (definition) callbacks.onNodeOutput?.(node.id, generateMockOutput(definition, node.data.label));
      }, elapsed);
    });
    elapsed += 250;
  });

  schedule(() => callbacks.onComplete(), elapsed);

  return () => {
    cancelled = true;
    timers.forEach((timer) => clearTimeout(timer));
  };
}
