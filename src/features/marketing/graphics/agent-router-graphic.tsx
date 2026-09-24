"use client";

import { useRef } from "react";
import { Bot, Building2, Calendar, Film, Search, Sparkles, UserCheck, Wrench } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { animateSignalPath } from "@/lib/gsap/animations";

const AGENTS = [
  { label: "SEO Agent", icon: Search, colorClass: "bg-accent-cyan/25 text-accent-cyan" },
  { label: "Marketing Agent", icon: Calendar, colorClass: "bg-pink-500/20 text-pink-400" },
  { label: "Developer Agent", icon: Wrench, colorClass: "bg-accent-indigo/25 text-accent-indigo" },
  { label: "China Agent", icon: Building2, colorClass: "bg-red-500/20 text-red-400" },
  { label: "Media Agent", icon: Film, colorClass: "bg-violet-500/20 text-violet-400" },
];

function Connector() {
  return (
    <div
      className="signal-connector relative h-4 w-px bg-gradient-to-b from-border-strong to-border"
      aria-hidden="true"
    />
  );
}

function Pill({
  label,
  icon: Icon,
  accent,
  small,
  colorClass,
}: {
  label: string;
  icon: typeof Bot;
  accent?: boolean;
  small?: boolean;
  colorClass?: string;
}) {
  return (
    <div
      className={
        accent
            ? "flex items-center gap-2 rounded-full border border-accent-purple/40 bg-gradient-to-r from-accent-purple/15 to-accent-blue/15 px-4 py-2 text-sm font-medium text-foreground shadow-[0_0_24px_-8px_rgba(168,85,247,0.28)]"
          : small
            ? "flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground"
            : "flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-medium text-foreground"
      }
    >
      {colorClass ? (
        <span className={`flex size-4 shrink-0 items-center justify-center rounded-full ${colorClass}`}>
          <Icon className="size-2.5" aria-hidden="true" />
        </span>
      ) : (
        <Icon className={small ? "size-3" : "size-3.5"} aria-hidden="true" />
      )}
      {label}
    </div>
  );
}

export function AgentRouterGraphic() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (!scope.current) return;
    const result = animateSignalPath(scope.current, ".signal-connector");
    return result?.cleanup;
  }, []);

  return (
    <div
      ref={scope}
      className="relative flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface px-6 py-8 shadow-sm"
    >
      <Pill label="Prompt" icon={Sparkles} small />
      <Connector />
      <Pill label="Crazydou AI" icon={Sparkles} accent />
      <Connector />
      <Pill label="AI Router" icon={Bot} />
      <Connector />
      <div className="flex flex-wrap items-start justify-center gap-2.5">
        {AGENTS.map((agent) => (
          <div key={agent.label} className="flex flex-col items-center gap-2">
            <div className="signal-connector relative h-3 w-px bg-border-strong" aria-hidden="true" />
            <Pill label={agent.label} icon={agent.icon} colorClass={agent.colorClass} small />
          </div>
        ))}
      </div>
      <Connector />
      <Pill label="Human Approval" icon={UserCheck} />
      <Connector />
      <Pill label="Connected Apps" icon={Bot} />
    </div>
  );
}
