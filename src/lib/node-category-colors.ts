import type { NodeCategory } from "@/types";

/**
 * Category → accent color for marketing/dashboard workflow *previews*
 * only (MiniWorkflow). The real editor's node accent stays driven by each
 * NodeDefinition's `accent` field (node-shell.tsx) — kept separate so this
 * purely cosmetic mapping can't regress editor behavior.
 */
const CATEGORY_COLOR_CLASSES: Record<NodeCategory, string> = {
  core: "bg-orange-500/20 text-orange-400",
  logic: "bg-teal-500/20 text-teal-400",
  ai: "bg-accent-purple/25 text-accent-purple",
  model: "bg-accent-blue/25 text-accent-blue",
  memory: "bg-sky-500/20 text-sky-400",
  knowledge: "bg-accent-indigo/25 text-accent-indigo",
  mcp: "bg-violet-500/20 text-violet-400",
  media: "bg-violet-500/20 text-violet-400",
  seo: "bg-accent-cyan/25 text-accent-cyan",
  marketing: "bg-pink-500/20 text-pink-400",
  social: "bg-pink-500/20 text-pink-400",
  china: "bg-red-500/20 text-red-400",
  developer: "bg-accent-indigo/25 text-accent-indigo",
  data: "bg-teal-500/20 text-teal-400",
  human: "bg-warning/20 text-warning",
};

export function categoryColorClasses(category: NodeCategory): string {
  return CATEGORY_COLOR_CLASSES[category] ?? "bg-white/10 text-white/70";
}
