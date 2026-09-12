import { CheckCircle2, Pencil, Plus, XCircle } from "lucide-react";
import { ActivityTimeline, type ActivityTimelineItem } from "@/components/ui/activity-timeline";
import { RUNS } from "@/lib/mock/runs";
import type { ExecutionStatus, WorkflowSummary } from "@/types";

interface TimedItem extends ActivityTimelineItem {
  timestamp: number;
}

function runTone(status: ExecutionStatus): ActivityTimelineItem["tone"] {
  if (status === "success") return "success";
  if (status === "error") return "danger";
  return "info";
}

export function AutomationsActivityView({ workflows }: { workflows: WorkflowSummary[] }) {
  const timed: TimedItem[] = [
    ...workflows.map((workflow) => ({
      id: `updated-${workflow.id}`,
      time: new Date(workflow.updatedAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      title: `${workflow.name} was updated`,
      description: `Status: ${workflow.status} · Folder: ${workflow.folder}`,
      icon: Pencil,
      tone: "neutral" as const,
      timestamp: new Date(workflow.updatedAt).getTime(),
    })),
    ...RUNS.map((run) => ({
      id: `run-${run.id}`,
      time: new Date(run.startedAt).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
      title: `${run.workflowName} ${run.status === "success" ? "ran successfully" : run.status === "error" ? "failed" : "ran"}`,
      description: `Triggered by ${run.trigger}`,
      icon: run.status === "success" ? CheckCircle2 : run.status === "error" ? XCircle : Plus,
      tone: runTone(run.status),
      timestamp: new Date(run.startedAt).getTime(),
    })),
  ];
  const items = [...timed].sort((a, b) => b.timestamp - a.timestamp);

  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <ActivityTimeline items={items} />
    </div>
  );
}
