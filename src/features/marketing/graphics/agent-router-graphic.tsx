import { Bot, Building2, Calendar, Film, Search, Sparkles, UserCheck, Wrench } from "lucide-react";

const AGENTS = [
  { label: "SEO Agent", icon: Search },
  { label: "Marketing Agent", icon: Calendar },
  { label: "Developer Agent", icon: Wrench },
  { label: "China Agent", icon: Building2 },
  { label: "Media Agent", icon: Film },
];

function Connector() {
  return <div className="h-4 w-px bg-gradient-to-b from-white/25 to-white/5" aria-hidden="true" />;
}

function Pill({
  label,
  icon: Icon,
  accent,
  small,
}: {
  label: string;
  icon: typeof Bot;
  accent?: boolean;
  small?: boolean;
}) {
  return (
    <div
      className={
        accent
          ? "flex items-center gap-2 rounded-full border border-accent-purple/40 bg-gradient-to-r from-accent-purple/25 to-accent-blue/20 px-4 py-2 text-sm font-medium text-white shadow-[0_0_24px_-8px_rgba(168,85,247,0.6)]"
          : small
            ? "flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-white/85"
            : "flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-white/90"
      }
    >
      <Icon className={small ? "size-3" : "size-3.5"} aria-hidden="true" />
      {label}
    </div>
  );
}

export function AgentRouterGraphic() {
  return (
    <div className="relative flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.02] px-6 py-8">
      <Pill label="Prompt" icon={Sparkles} small />
      <Connector />
      <Pill label="Crazydou AI" icon={Sparkles} accent />
      <Connector />
      <Pill label="AI Router" icon={Bot} />
      <Connector />
      <div className="flex flex-wrap items-start justify-center gap-2.5">
        {AGENTS.map((agent) => (
          <div key={agent.label} className="flex flex-col items-center gap-2">
            <div className="h-3 w-px bg-white/15" aria-hidden="true" />
            <Pill label={agent.label} icon={agent.icon} small />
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
