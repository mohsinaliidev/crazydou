import { Bot, CheckCircle2, Plus, XCircle } from "lucide-react";
import { ActivityTimeline, type ActivityTimelineItem } from "@/components/ui/activity-timeline";
import { AGENTS } from "@/lib/mock/agents";
import { RUNS } from "@/lib/mock/runs";
import { WORKFLOWS } from "@/lib/mock/workflows";

function timeLabel(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

function buildItems(): ActivityTimelineItem[] {
  const runItems: ActivityTimelineItem[] = RUNS.slice(0, 4).map((run) => ({
    id: run.id,
    time: timeLabel(run.startedAt),
    title: `${run.workflowName} ${run.status === "success" ? "executed successfully" : run.status === "error" ? "failed" : "is running"}`,
    description: `Triggered by ${run.trigger}`,
    icon: run.status === "success" ? CheckCircle2 : run.status === "error" ? XCircle : Bot,
    tone: run.status === "success" ? "success" : run.status === "error" ? "danger" : "info",
  }));

  const agentItem = AGENTS.find((a) => a.recentActivity);
  const agentItems: ActivityTimelineItem[] = agentItem
    ? [
        {
          id: `agent-${agentItem.id}`,
          time: timeLabel(new Date(Date.now() - 90 * 60 * 1000).toISOString()),
          title: `${agentItem.name} completed a task`,
          description: agentItem.recentActivity,
          icon: Bot,
          tone: "info",
        },
      ]
    : [];

  const newestWorkflow = [...WORKFLOWS].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )[0];
  const createdItems: ActivityTimelineItem[] = newestWorkflow
    ? [
        {
          id: `created-${newestWorkflow.id}`,
          time: timeLabel(newestWorkflow.updatedAt),
          title: "New automation created",
          description: newestWorkflow.name,
          icon: Plus,
          tone: "neutral",
        },
      ]
    : [];

  return [...runItems, ...agentItems, ...createdItems].slice(0, 6);
}

export function DashboardActivityFeed() {
  return (
    <div className="rounded-lg border border-border bg-surface p-4">
      <h3 className="text-sm font-medium">Activity timeline</h3>
      <div className="mt-3">
        <ActivityTimeline items={buildItems()} />
      </div>
    </div>
  );
}
