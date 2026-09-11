import type { Metadata } from "next";
import { ActivityChart } from "@/features/dashboard/components/activity-chart";
import { ApprovalQueue } from "@/features/dashboard/components/approval-queue";
import { DashboardComposer } from "@/features/dashboard/components/dashboard-composer";
import { DashboardMetrics } from "@/features/dashboard/components/dashboard-metrics";
import { NeedsAttention } from "@/features/dashboard/components/needs-attention";
import { RecentAgents } from "@/features/dashboard/components/recent-agents";
import { RecentConnections } from "@/features/dashboard/components/recent-connections";
import { RecentRuns } from "@/features/dashboard/components/recent-runs";
import { RecentWorkflows } from "@/features/dashboard/components/recent-workflows";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div>
        <p className="text-sm text-muted-foreground">Good to see you, Abdullah.</p>
        <h1 className="text-xl font-semibold tracking-tight">Crazydou Workspace</h1>
      </div>

      <DashboardComposer />

      <DashboardMetrics />

      <div className="grid gap-4 lg:grid-cols-3">
        <ActivityChart />
        <NeedsAttention />
        <ApprovalQueue />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RecentWorkflows />
        <RecentRuns />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <RecentAgents />
        <RecentConnections />
      </div>
    </div>
  );
}
