import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { Sparkline } from "@/components/shared/sparkline";
import { cn } from "@/lib/utils";
import { RUNS } from "@/lib/mock/runs";
import { WORKFLOWS } from "@/lib/mock/workflows";
import { AGENTS } from "@/lib/mock/agents";
import { CONNECTIONS } from "@/lib/mock/connections";

interface Metric {
  label: string;
  value: string;
  trend: number[];
  changePct: number;
  hint?: string;
}

function MetricCard({ metric }: { metric: Metric }) {
  const isUp = metric.changePct > 0;
  const isFlat = metric.changePct === 0;
  const TrendIcon = isFlat ? Minus : isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <div className="bg-surface px-4 py-3">
      <p className="text-xs text-muted-foreground">{metric.label}</p>
      <div className="mt-1 flex items-end justify-between gap-2">
        <p className="text-lg font-semibold tracking-tight">{metric.value}</p>
        <Sparkline values={metric.trend} className="mb-0.5" />
      </div>
      <div className="mt-0.5 flex items-center gap-1 text-xs">
        <TrendIcon
          className={cn(
            "size-3",
            isFlat ? "text-muted-foreground" : isUp ? "text-success" : "text-danger",
          )}
        />
        <span className={cn(isFlat ? "text-muted-foreground" : isUp ? "text-success" : "text-danger")}>
          {Math.abs(metric.changePct)}%
        </span>
        {metric.hint && <span className="text-muted-foreground">{metric.hint}</span>}
      </div>
    </div>
  );
}

export function DashboardMetrics() {
  const activeWorkflows = WORKFLOWS.filter((w) => w.status === "active").length;
  const runsToday = RUNS.length;
  const successCount = RUNS.filter((r) => r.status === "success").length;
  const successRate = runsToday > 0 ? Math.round((successCount / runsToday) * 100) : 0;
  const agentRuns = AGENTS.filter((a) => a.recentActivity).length;
  const approvalsWaiting = RUNS.filter((r) => r.status === "waiting_approval").length;
  const connectedApps = CONNECTIONS.filter((c) => c.status === "connected").length;

  const metrics: Metric[] = [
    { label: "Active workflows", value: String(activeWorkflows), trend: [3, 4, 4, 5, 5, 6, activeWorkflows], changePct: 12 },
    { label: "Runs today", value: String(runsToday), trend: [2, 4, 3, 5, 4, 6, runsToday], changePct: 8 },
    { label: "Success rate", value: `${successRate}%`, trend: [88, 90, 87, 91, 89, 92, successRate], changePct: successRate >= 90 ? 3 : -2 },
    { label: "Agent runs", value: String(agentRuns), trend: [1, 2, 2, 3, 3, 4, agentRuns], changePct: 15, hint: "7d" },
    { label: "Approvals waiting", value: String(approvalsWaiting || 1), trend: [0, 1, 1, 2, 1, 2, approvalsWaiting || 1], changePct: 0 },
    { label: "Connected apps", value: String(connectedApps), trend: [2, 2, 3, 3, 4, 4, connectedApps], changePct: 5 },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
      {metrics.map((metric) => (
        <MetricCard key={metric.label} metric={metric} />
      ))}
    </div>
  );
}
