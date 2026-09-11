import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { MetricStrip } from "@/components/shared/metric-strip";
import { ADMIN_CONNECTOR_HEALTH, ADMIN_USERS } from "@/lib/mock/admin";
import { RUNS } from "@/lib/mock/runs";
import { WORKFLOWS } from "@/lib/mock/workflows";

export const metadata: Metadata = { title: "Admin Overview" };

export default function AdminOverviewPage() {
  const activeWorkflows = WORKFLOWS.filter((w) => w.status === "active").length;
  const failedRuns = RUNS.filter((r) => r.status === "error").length;
  const degradedConnectors = ADMIN_CONNECTOR_HEALTH.filter((c) => c.status === "degraded" || c.status === "down").length;

  return (
    <div>
      <PageHeader title="Overview" description="Platform-wide metrics across all organizations and workspaces." />
      <div className="space-y-4 p-4 sm:p-6">
        <MetricStrip
          metrics={[
            { label: "Total users", value: String(ADMIN_USERS.length) },
            { label: "Organizations", value: "1" },
            { label: "Workspaces", value: "1" },
            { label: "Active workflows", value: String(activeWorkflows) },
            { label: "Runs today", value: String(RUNS.length) },
            { label: "Failed runs", value: String(failedRuns), hint: failedRuns > 0 ? "Needs attention" : undefined },
            { label: "Connector issues", value: String(degradedConnectors) },
          ]}
        />
      </div>
    </div>
  );
}
