import Link from "next/link";
import { AlertTriangle, Gauge, KeyRound, Plug, UserCheck, XCircle } from "lucide-react";

interface AttentionItem {
  id: string;
  label: string;
  detail: string;
  icon: typeof AlertTriangle;
  href: string;
  tone: "danger" | "warning";
}

const ITEMS: AttentionItem[] = [
  { id: "1", label: "Repository QA Agent failed", detail: "Last run errored at the QA Agent step", icon: XCircle, href: "/automations/wf-repository-qa", tone: "danger" },
  { id: "2", label: "WordPress credential expiring", detail: "Reconnect within 5 days", icon: KeyRound, href: "/connections", tone: "warning" },
  { id: "3", label: "SEO Content Engine waiting on approval", detail: "Article draft needs review", icon: UserCheck, href: "/automations/wf-seo-content-engine", tone: "warning" },
  { id: "4", label: "Douyin connection requires setup", detail: "Awaiting account approval", icon: Plug, href: "/connections", tone: "warning" },
  { id: "5", label: "Crazydou Local usage high", detail: "Nearing local runtime capacity", icon: Gauge, href: "/models", tone: "warning" },
];

export function NeedsAttention() {
  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-medium">Needs attention</h2>
        <span className="text-xs text-muted-foreground">{ITEMS.length}</span>
      </header>
      <div className="divide-y divide-border">
        {ITEMS.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="flex items-start gap-2.5 px-4 py-2.5 text-sm transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover"
          >
            <item.icon
              className={`mt-0.5 size-3.5 shrink-0 ${item.tone === "danger" ? "text-danger" : "text-warning"}`}
            />
            <div className="min-w-0">
              <p className="truncate font-medium">{item.label}</p>
              <p className="truncate text-xs text-muted-foreground">{item.detail}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
