import { MetricStrip } from "@/components/shared/metric-strip";
import { RUNS } from "@/lib/mock/runs";
import { WORKFLOWS } from "@/lib/mock/workflows";
import { AGENTS } from "@/lib/mock/agents";
import { CONNECTIONS } from "@/lib/mock/connections";

export function DashboardMetrics() {
  const activeWorkflows = WORKFLOWS.filter((w) => w.status === "active").length;
  const runsToday = RUNS.length;
  const successCount = RUNS.filter((r) => r.status === "success").length;
  const successRate = runsToday > 0 ? Math.round((successCount / runsToday) * 100) : 0;
  const agentRuns = AGENTS.filter((a) => a.recentActivity).length;
  const approvalsWaiting = RUNS.filter((r) => r.status === "waiting_approval").length;
  const connectedApps = CONNECTIONS.filter((c) => c.status === "connected").length;

  return (
    <MetricStrip
      metrics={[
        { label: "Active workflows", value: String(activeWorkflows) },
        { label: "Runs today", value: String(runsToday) },
        { label: "Success rate", value: `${successRate}%` },
        { label: "Agent runs", value: String(agentRuns), hint: "last 7 days" },
        { label: "Approvals waiting", value: String(approvalsWaiting || 1) },
        { label: "Connected apps", value: String(connectedApps) },
      ]}
    />
  );
}
