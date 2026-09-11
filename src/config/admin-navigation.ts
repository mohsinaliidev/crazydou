import type { LucideIcon } from "lucide-react";
import {
  Activity,
  Building2,
  CreditCard,
  Cpu,
  Flag,
  Gauge,
  LayoutDashboard,
  ListChecks,
  Plug,
  ScrollText,
  Users,
  Wallet,
} from "lucide-react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Users", href: "/admin/users", icon: Users },
  { label: "Organizations", href: "/admin/organizations", icon: Building2 },
  { label: "Workspaces", href: "/admin/workspaces", icon: Building2 },
  { label: "Plans", href: "/admin/plans", icon: CreditCard },
  { label: "Subscriptions", href: "/admin/subscriptions", icon: Wallet },
  { label: "Usage", href: "/admin/usage", icon: Gauge },
  { label: "Models", href: "/admin/models", icon: Cpu },
  { label: "Connectors", href: "/admin/connectors", icon: Plug },
  { label: "Executions", href: "/admin/executions", icon: Activity },
  { label: "Jobs", href: "/admin/jobs", icon: ListChecks },
  { label: "Audit Logs", href: "/admin/audit", icon: ScrollText },
  { label: "Feature Flags", href: "/admin/feature-flags", icon: Flag },
  { label: "System Health", href: "/admin/system-health", icon: Activity },
];
