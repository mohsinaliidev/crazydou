"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { EyeOff, GripVertical, LayoutGrid, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DEFAULT_WIDGET_ORDER, SPAN_CLASS, WIDGET_REGISTRY } from "./widget-registry";

const STORAGE_KEY = "crazydou.dashboard.widgets.v1";

interface WidgetLayout {
  order: string[];
  hidden: string[];
}

const DEFAULT_LAYOUT: WidgetLayout = { order: DEFAULT_WIDGET_ORDER, hidden: [] };

/**
 * Module-level store (not component state) so reading/writing the saved
 * layout never needs an effect: useSyncExternalStore drives the
 * server/client split (default on the server + first hydration pass,
 * the real localStorage value right after) without a manual setState.
 */
let currentLayout: WidgetLayout = DEFAULT_LAYOUT;
let loadedFromStorage = false;
const listeners = new Set<() => void>();

function reconcileWithRegistry(parsed: WidgetLayout): WidgetLayout {
  const known = new Set(DEFAULT_WIDGET_ORDER);
  const order = parsed.order.filter((id) => known.has(id));
  for (const id of DEFAULT_WIDGET_ORDER) {
    if (!order.includes(id)) order.push(id);
  }
  return { order, hidden: parsed.hidden.filter((id) => known.has(id)) };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): WidgetLayout {
  if (!loadedFromStorage) {
    loadedFromStorage = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) currentLayout = reconcileWithRegistry(JSON.parse(raw) as WidgetLayout);
    } catch {
      // Corrupt/blocked storage — keep the default layout.
    }
  }
  return currentLayout;
}

function getServerSnapshot(): WidgetLayout {
  return DEFAULT_LAYOUT;
}

function setLayout(next: WidgetLayout) {
  currentLayout = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Best-effort only — a full/blocked localStorage should not break the dashboard.
  }
  listeners.forEach((listener) => listener());
}

function SortableWidget({ id, title, span, hidden, onHide, children }: {
  id: string;
  title: string;
  span: 2 | 3 | 4 | 6;
  hidden: boolean;
  onHide: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  if (hidden) return null;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("group/widget relative col-span-full pl-0 sm:pl-3", SPAN_CLASS[span], isDragging && "z-10 opacity-80")}
    >
      <div className="pointer-events-none absolute left-0 top-2 z-10 hidden -translate-x-1/2 flex-col gap-1 opacity-0 transition-opacity duration-[var(--duration-fast)] group-focus-within/widget:pointer-events-auto group-focus-within/widget:opacity-100 group-hover/widget:pointer-events-auto group-hover/widget:opacity-100 sm:flex">
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag ${title}`}
          className="flex size-7 cursor-grab items-center justify-center rounded-md border border-border bg-surface-raised text-muted-foreground shadow-sm transition-colors hover:border-border-strong hover:text-foreground active:cursor-grabbing"
        >
          <GripVertical className="size-3.5" />
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <button
                type="button"
                aria-label={`${title} widget options`}
                className="flex size-7 items-center justify-center rounded-md border border-border bg-surface-raised text-muted-foreground shadow-sm transition-colors hover:border-border-strong hover:text-foreground data-[popup-open]:border-border-strong data-[popup-open]:text-foreground"
              />
            }
          >
            <MoreHorizontal className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" side="right" className="w-40">
            <DropdownMenuLabel>{title}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onHide}>
              <EyeOff className="size-3.5" />
              Hide widget
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {children}
    </div>
  );
}

export function WidgetGrid() {
  const layout = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function updateLayout(next: WidgetLayout) {
    setLayout(next);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = layout.order.indexOf(String(active.id));
    const newIndex = layout.order.indexOf(String(over.id));
    updateLayout({ ...layout, order: arrayMove(layout.order, oldIndex, newIndex) });
  }

  const widgetsById = new Map(WIDGET_REGISTRY.map((w) => [w.id, w]));
  const hiddenWidgets = WIDGET_REGISTRY.filter((w) => layout.hidden.includes(w.id));

  return (
    <div>
      <div className="mb-2 flex items-center justify-end">
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="gap-1.5" />}>
            <LayoutGrid className="size-3.5" /> Widgets
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Add widget</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {hiddenWidgets.length === 0 ? (
              <DropdownMenuItem disabled>All widgets are visible</DropdownMenuItem>
            ) : (
              hiddenWidgets.map((widget) => (
                <DropdownMenuItem
                  key={widget.id}
                  onClick={() => updateLayout({ ...layout, hidden: layout.hidden.filter((id) => id !== widget.id) })}
                >
                  {widget.title}
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <DndContext
        id="dashboard-widget-grid"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={layout.order} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {layout.order.map((id) => {
              const widget = widgetsById.get(id);
              if (!widget) return null;
              const Component = widget.Component;
              return (
                <SortableWidget
                  key={id}
                  id={id}
                  title={widget.title}
                  span={widget.span}
                  hidden={layout.hidden.includes(id)}
                  onHide={() => updateLayout({ ...layout, hidden: [...layout.hidden, id] })}
                >
                  <Component />
                </SortableWidget>
              );
            })}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
