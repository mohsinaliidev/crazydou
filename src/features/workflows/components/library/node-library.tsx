"use client";

import { useMemo, useState } from "react";
import { PanelLeftClose, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { renderIcon } from "@/lib/icon-registry";
import { NODE_CATEGORY_LABELS } from "@/lib/mock/node-definitions";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import type { NodeDefinition } from "@/types";

export function NodeLibrary({
  definitions,
  onAddNode,
}: {
  definitions: NodeDefinition[];
  onAddNode: (definition: NodeDefinition) => void;
}) {
  const [search, setSearch] = useState("");
  const toggleLibrary = useWorkflowEditorStore((s) => s.toggleLibrary);

  const grouped = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? definitions.filter(
          (d) => d.name.toLowerCase().includes(query) || d.description.toLowerCase().includes(query),
        )
      : definitions;
    const groups = new Map<string, NodeDefinition[]>();
    for (const definition of filtered) {
      const list = groups.get(definition.category) ?? [];
      list.push(definition);
      groups.set(definition.category, list);
    }
    return groups;
  }, [definitions, search]);

  return (
    <div className="flex h-full flex-col border-r border-border bg-surface">
      <div className="flex items-center gap-1.5 border-b border-border px-2 py-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search nodes…"
            className="h-7 pl-7 text-xs"
          />
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleLibrary}
          aria-label="Collapse node library"
          className="hidden lg:inline-flex"
        >
          <PanelLeftClose className="size-3.5" />
        </Button>
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-2">
        {Array.from(grouped.entries()).map(([category, items]) => (
          <div key={category} className="mb-3">
            <p className="px-1.5 pb-1 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
              {NODE_CATEGORY_LABELS[category] ?? category}
            </p>
            <div className="space-y-0.5">
              {items.map((definition) => (
                <LibraryItem key={definition.id} definition={definition} onAdd={() => onAddNode(definition)} />
              ))}
            </div>
          </div>
        ))}
        {grouped.size === 0 && (
          <p className="px-1.5 py-4 text-center text-xs text-muted-foreground">No nodes match “{search}”.</p>
        )}
      </div>
    </div>
  );
}

function LibraryItem({ definition, onAdd }: { definition: NodeDefinition; onAdd: () => void }) {
  function handleDragStart(event: React.DragEvent) {
    event.dataTransfer.setData("application/crazydou-node", definition.id);
    event.dataTransfer.effectAllowed = "move";
  }

  return (
    <button
      type="button"
      draggable
      onDragStart={handleDragStart}
      onClick={onAdd}
      className="flex w-full items-start gap-2 rounded-md px-1.5 py-1.5 text-left transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover"
    >
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        {renderIcon(definition.icon, { className: "size-3.5", "aria-hidden": "true" })}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-xs font-medium">{definition.name}</span>
        <span className="block truncate text-[11px] text-muted-foreground">{definition.description}</span>
      </span>
    </button>
  );
}
