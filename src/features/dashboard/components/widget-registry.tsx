import type { ComponentType } from "react";
import { ActivityChart } from "./activity-chart";
import { ApprovalQueue } from "./approval-queue";
import { DashboardActivityFeed } from "./dashboard-activity-feed";
import { DashboardMetrics } from "./dashboard-metrics";
import { ExecutionAnalytics } from "./execution-analytics";
import { NeedsAttention } from "./needs-attention";
import { RecentAgents } from "./recent-agents";
import { RecentConnections } from "./recent-connections";
import { RecentRuns } from "./recent-runs";
import { RecentWorkflows } from "./recent-workflows";

export interface WidgetDefinition {
  id: string;
  title: string;
  /** Grid columns to span at the lg breakpoint (grid is 6 columns wide). */
  span: 2 | 3 | 4 | 6;
  Component: ComponentType;
}

export const WIDGET_REGISTRY: WidgetDefinition[] = [
  { id: "dashboard-metrics", title: "Automation overview", span: 6, Component: DashboardMetrics },
  { id: "execution-analytics", title: "Execution analytics", span: 4, Component: ExecutionAnalytics },
  { id: "activity-feed", title: "Activity timeline", span: 2, Component: DashboardActivityFeed },
  { id: "activity-chart", title: "Runs over time", span: 2, Component: ActivityChart },
  { id: "needs-attention", title: "Needs attention", span: 2, Component: NeedsAttention },
  { id: "approval-queue", title: "Approval queue", span: 2, Component: ApprovalQueue },
  { id: "recent-workflows", title: "Recent workflows", span: 3, Component: RecentWorkflows },
  { id: "recent-runs", title: "Recent runs", span: 3, Component: RecentRuns },
  { id: "recent-agents", title: "Recent agents", span: 3, Component: RecentAgents },
  { id: "recent-connections", title: "Recent connections", span: 3, Component: RecentConnections },
];

export const DEFAULT_WIDGET_ORDER = WIDGET_REGISTRY.map((w) => w.id);

export const SPAN_CLASS: Record<WidgetDefinition["span"], string> = {
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  6: "lg:col-span-6",
};
