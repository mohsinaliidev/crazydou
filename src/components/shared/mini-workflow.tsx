import { ArrowRight } from "lucide-react";
import { renderIcon } from "@/lib/icon-registry";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { categoryColorClasses } from "@/lib/node-category-colors";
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
  animateReveal = false,
}: {
  nodes: WorkflowNodeRecord[];
  edges: WorkflowEdgeRecord[];
  tone?: "dark" | "light";
  className?: string;
  /** Stagger a brief highlight across nodes on hover — a reveal cue, not a fake execution replay. */
  animateReveal?: boolean;
}) {
  const outgoingCount = new Map<string, number>();
  edges.forEach((edge) => outgoingCount.set(edge.source, (outgoingCount.get(edge.source) ?? 0) + 1));

  const branchSourceId = [...outgoingCount.entries()].find(([, count]) => count > 1)?.[0];
  const branchEdges = branchSourceId ? edges.filter((edge) => edge.source === branchSourceId) : [];
  const branchLeafIds = new Set(branchEdges.map((edge) => edge.target));

  const mainChain = nodes.filter((node) => !branchLeafIds.has(node.id));
  const branchNodes = nodes.filter((node) => branchLeafIds.has(node.id));

  return (
    <div className={cn("group/flow flex flex-wrap items-center gap-2", className)}>
      {mainChain.map((node, index) => (
        <div key={node.id} className="flex items-center gap-2">
          <WorkflowPill node={node} tone={tone} index={index} animateReveal={animateReveal} />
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
            {branchNodes.map((node, index) => {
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
                  <WorkflowPill
                    node={node}
                    tone={tone}
                    index={mainChain.length + index}
                    animateReveal={animateReveal}
                  />
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function WorkflowPill({
  node,
  tone,
  index,
  animateReveal,
}: {
  node: WorkflowNodeRecord;
  tone: "dark" | "light";
  index: number;
  animateReveal: boolean;
}) {
  const definition = getNodeDefinition(node.data.definitionId);
  if (!definition) return null;

  return (
    <div
      className={cn(
        "flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors duration-[var(--duration-normal)]",
        tone === "dark"
          ? "border-white/10 bg-white/[0.04] text-white/90"
          // Explicit color, not text-foreground: the marketing homepage's
          // "light" sections are a manually-forced white background while
          // the app's global theme defaults to dark, so the semantic
          // --foreground token still resolves to near-white here.
          : "border-black/10 bg-black/[0.03] text-neutral-900",
        animateReveal &&
          (tone === "dark"
            ? "group-hover/flow:border-accent-purple/40"
            : "group-hover/flow:border-accent-purple/30"),
      )}
      style={animateReveal ? { transitionDelay: `${index * 70}ms` } : undefined}
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded-full",
          categoryColorClasses(definition.category),
        )}
      >
        {renderIcon(definition.icon, { className: "size-2.5" })}
      </span>
      {node.data.label}
    </div>
  );
}
