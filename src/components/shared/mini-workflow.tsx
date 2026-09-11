import { ArrowRight } from "lucide-react";
import { renderIcon } from "@/lib/icon-registry";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { cn } from "@/lib/utils";
import type { WorkflowEdgeRecord, WorkflowNodeRecord } from "@/types";

/**
 * A lightweight, non-interactive presentational rendering of a real
 * Crazydou workflow graph (same WorkflowNodeRecord/WorkflowEdgeRecord
 * shape the editor uses) — for marketing pages, run details, dashboard
 * cards, and community previews that want a "live" product graphic
 * without mounting a full @xyflow/react canvas.
 */
export function MiniWorkflow({
  nodes,
  edges,
  tone = "dark",
  className,
}: {
  nodes: WorkflowNodeRecord[];
  edges: WorkflowEdgeRecord[];
  tone?: "dark" | "light";
  className?: string;
}) {
  const outgoingCount = new Map<string, number>();
  edges.forEach((edge) => outgoingCount.set(edge.source, (outgoingCount.get(edge.source) ?? 0) + 1));

  const branchSourceId = [...outgoingCount.entries()].find(([, count]) => count > 1)?.[0];
  const branchEdges = branchSourceId ? edges.filter((edge) => edge.source === branchSourceId) : [];
  const branchLeafIds = new Set(branchEdges.map((edge) => edge.target));

  const mainChain = nodes.filter((node) => !branchLeafIds.has(node.id));
  const branchNodes = nodes.filter((node) => branchLeafIds.has(node.id));

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      {mainChain.map((node, index) => (
        <div key={node.id} className="flex items-center gap-2">
          <WorkflowPill node={node} tone={tone} />
          {index < mainChain.length - 1 && (
            <ArrowRight
              className={cn("size-3.5 shrink-0", tone === "dark" ? "text-white/25" : "text-black/20")}
              aria-hidden="true"
            />
          )}
        </div>
      ))}
      {branchNodes.length > 0 && (
        <>
          <ArrowRight
            className={cn("size-3.5 shrink-0", tone === "dark" ? "text-white/25" : "text-black/20")}
            aria-hidden="true"
          />
          <div className="flex flex-col gap-1.5">
            {branchNodes.map((node) => {
              const edgeLabel = branchEdges.find((edge) => edge.target === node.id)?.label;
              return (
                <div key={node.id} className="flex items-center gap-1.5">
                  {edgeLabel && (
                    <span
                      className={cn(
                        "text-[10px] uppercase tracking-wide",
                        tone === "dark" ? "text-white/35" : "text-black/35",
                      )}
                    >
                      {edgeLabel}
                    </span>
                  )}
                  <WorkflowPill node={node} tone={tone} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function WorkflowPill({ node, tone }: { node: WorkflowNodeRecord; tone: "dark" | "light" }) {
  const definition = getNodeDefinition(node.data.definitionId);
  if (!definition) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-medium",
        tone === "dark"
          ? "border-white/10 bg-white/[0.04] text-white/90"
          : "border-black/10 bg-black/[0.03] text-foreground",
      )}
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded-full",
          tone === "dark" ? "bg-accent-purple/25 text-accent-purple" : "bg-accent-purple/10 text-accent-purple",
        )}
      >
        {renderIcon(definition.icon, { className: "size-2.5" })}
      </span>
      {node.data.label}
    </div>
  );
}
