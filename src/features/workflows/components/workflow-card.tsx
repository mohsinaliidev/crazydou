"use client";

import type { MouseEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Archive, Copy, Download, MoreHorizontal, Share2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  useArchiveWorkflow,
  useDeleteWorkflow,
  useDuplicateWorkflow,
} from "@/features/workflows/api/hooks";
import { RUNS } from "@/lib/mock/runs";
import type { WorkflowStatus, WorkflowSummary } from "@/types";

const STATUS_TONE: Record<WorkflowStatus, "success" | "neutral" | "warning"> = {
  active: "success",
  draft: "neutral",
  inactive: "neutral",
  archived: "warning",
};

function successRateFor(workflowId: string): number | null {
  const runs = RUNS.filter((run) => run.workflowId === workflowId);
  if (runs.length === 0) return null;
  const succeeded = runs.filter((run) => run.status === "success").length;
  return Math.round((succeeded / runs.length) * 100);
}

export function WorkflowCard({ workflow }: { workflow: WorkflowSummary }) {
  const router = useRouter();
  const duplicateWorkflow = useDuplicateWorkflow();
  const archiveWorkflow = useArchiveWorkflow();
  const deleteWorkflow = useDeleteWorkflow();
  const successRate = successRateFor(workflow.id);

  async function handleDuplicate() {
    const copy = await duplicateWorkflow.mutateAsync(workflow.id);
    toast.success(`Duplicated as "${copy.name}"`);
  }

  function handleShare() {
    const url = `${window.location.origin}/automations/${workflow.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    toast.success("Share link copied to clipboard");
  }

  function handleExport() {
    const blob = new Blob([JSON.stringify(workflow, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${workflow.id}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Exported workflow JSON");
  }

  async function handleArchive() {
    await archiveWorkflow.mutateAsync(workflow.id);
    toast.success("Automation archived");
  }

  async function handleDelete() {
    await deleteWorkflow.mutateAsync(workflow.id);
    toast.success("Automation deleted");
  }

  return (
    <div
      className="group flex cursor-pointer flex-col gap-3 rounded-lg border border-border bg-surface p-4 transition-colors duration-[var(--duration-fast)] hover:border-border-strong"
      onClick={() => router.push(`/automations/${workflow.id}`)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{workflow.name}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{workflow.description}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="shrink-0 opacity-0 group-hover:opacity-100"
                onClick={(event: MouseEvent) => event.stopPropagation()}
                aria-label={`Actions for ${workflow.name}`}
              />
            }
          >
            <MoreHorizontal className="size-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            <DropdownMenuItem onClick={() => router.push(`/automations/${workflow.id}`)}>
              Open
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDuplicate} disabled={duplicateWorkflow.isPending}>
              <Copy className="size-3.5" /> Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleShare}>
              <Share2 className="size-3.5" /> Share
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleExport}>
              <Download className="size-3.5" /> Export
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleArchive} disabled={archiveWorkflow.isPending}>
              <Archive className="size-3.5" /> Archive
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteWorkflow.isPending}
            >
              <Trash2 className="size-3.5" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <StatusBadge label={workflow.status} tone={STATUS_TONE[workflow.status]} />
        <StatusBadge label={workflow.folder} tone="neutral" />
      </div>

      <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
        <span>{workflow.owner}</span>
        <span>{successRate !== null ? `${successRate}% success` : "No runs yet"}</span>
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span>Last run: {workflow.lastRunStatus ?? "—"}</span>
        <span>{new Date(workflow.updatedAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}
