import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Plug, Server, Users } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = { title: "Settings" };

const SETTINGS_LINKS = [
  {
    href: "/settings/team",
    icon: Users,
    title: "Team",
    description: "Members, roles, and pending invitations.",
  },
  {
    href: "/settings/connections",
    icon: Plug,
    title: "Connections",
    description: "Connected apps and their status.",
  },
  {
    href: "/settings/environments",
    icon: Server,
    title: "Environments",
    description: "Development, testing, and production variables.",
  },
];

export default function SettingsPage() {
  return (
    <div>
      <PageHeader
        title="Settings"
        description="Workspace, team, connections, and environments. Profile, appearance, security, and billing are still coming soon."
      />
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {SETTINGS_LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center gap-3 rounded-lg border border-border bg-surface p-4 transition-colors duration-[var(--duration-fast)] hover:border-border-strong hover:bg-surface-hover"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-purple/15 text-accent-purple">
              <link.icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{link.title}</p>
              <p className="text-xs text-muted-foreground">{link.description}</p>
            </div>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </div>
  );
}
