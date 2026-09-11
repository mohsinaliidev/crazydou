"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ChevronRight,
  Loader2,
  MoreHorizontal,
  Play,
  Plus,
  Redo2,
  Save,
  Share2,
  Undo2,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { NODE_CATEGORY_LABELS } from "@/lib/mock/node-definitions";
import type { NodeDefinition, WorkflowStatus } from "@/types";

interface WorkflowToolbarProps {
  name: string;
  status: WorkflowStatus;
  version: number;
  isSaving: boolean;
  isRunning: boolean;
  definitions: NodeDefinition[];
  onAddNode: (definition: NodeDefinition) => void;
  onSave: () => void;
  onRun: () => void;
  onPublish: () => void;
}

export function WorkflowToolbar({
  name,
  status,
  version,
  isSaving,
  isRunning,
  definitions,
  onAddNode,
  onSave,
  onRun,
  onPublish,
}: WorkflowToolbarProps) {
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  return (
    <div className="flex h-11 items-center gap-2 border-b border-border bg-surface px-2 sm:px-3">
      <Button variant="ghost" size="icon-sm" nativeButton={false} render={<Link href="/automations" />} aria-label="Back to automations">
        <ChevronRight className="size-4 rotate-180" />
      </Button>

      <div className="flex min-w-0 items-center gap-1 text-sm text-muted-foreground">
        <Link href="/automations" className="hover:text-foreground">
          Automations
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="truncate font-medium text-foreground">{name}</span>
      </div>

      <StatusBadge label={status} tone={status === "active" ? "success" : "neutral"} className="ml-1" />
      <span className="hidden text-xs text-muted-foreground sm:inline">v{version}</span>

      <div className="mx-1 hidden items-center gap-0.5 sm:flex">
        <Button variant="ghost" size="icon-sm" disabled aria-label="Undo">
          <Undo2 className="size-3.5" />
        </Button>
        <Button variant="ghost" size="icon-sm" disabled aria-label="Redo">
          <Redo2 className="size-3.5" />
        </Button>
      </div>

      <Popover open={quickAddOpen} onOpenChange={setQuickAddOpen}>
        <PopoverTrigger
          render={
            <Button variant="outline" size="sm" className="gap-1.5" />
          }
        >
          <Plus className="size-3.5" /> <span className="hidden sm:inline">Add node</span>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="start">
          <Command>
            <CommandInput placeholder="Search nodes…" />
            <CommandList>
              <CommandEmpty>No nodes found.</CommandEmpty>
              {Object.entries(NODE_CATEGORY_LABELS).map(([category, label]) => {
                const items = definitions.filter((d) => d.category === category);
                if (items.length === 0) return null;
                return (
                  <CommandGroup key={category} heading={label}>
                    {items.map((definition) => (
                      <CommandItem
                        key={definition.id}
                        onSelect={() => {
                          onAddNode(definition);
                          setQuickAddOpen(false);
                        }}
                      >
                        {definition.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                );
              })}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => toast("Sharing is coming in a future release.")}
          aria-label="Share"
        >
          <Share2 className="size-3.5" />
        </Button>
        <Button variant="outline" size="sm" className="gap-1.5" onClick={onSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
          Save
        </Button>
        <Button variant="outline" size="sm" onClick={onRun} disabled={isRunning}>
          Test
        </Button>
        <Button size="sm" className="gap-1.5" onClick={onRun} disabled={isRunning}>
          {isRunning ? <Loader2 className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
          Run
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="border-accent-purple/30 text-accent-purple hover:bg-accent-purple/10"
          onClick={onPublish}
        >
          Publish
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="More" />}>
            <MoreHorizontal className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => toast("Duplicate is coming in a future release.")}>
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => toast("Export is coming in a future release.")}>
              Export
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
