import { ArrowRight, Bot, Brain, Database, FileCheck2, Puzzle, UserCheck, Wrench, Zap } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";
import { cn } from "@/lib/utils";

const DEPENDENCIES = [
  { label: "Model", icon: Brain },
  { label: "Memory", icon: Database },
  { label: "Tools", icon: Wrench },
  { label: "Knowledge", icon: FileCheck2 },
  { label: "MCP", icon: Puzzle },
];

export function AgentDependencyGraphic() {
  return (
    <div className="flex flex-col items-center gap-3 py-2">
      <div className="flex items-center gap-2 rounded-full border border-accent-purple/40 bg-gradient-to-r from-accent-purple/25 to-accent-blue/20 px-4 py-2 text-sm font-medium text-white">
        <Bot className="size-3.5" /> Crazydou AI Agent
      </div>
      <div className="h-3 w-px bg-white/15" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-center gap-2">
        {DEPENDENCIES.map((dep) => (
          <div
            key={dep.label}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-medium text-white/85"
          >
            <dep.icon className="size-3" aria-hidden="true" />
            {dep.label}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ApprovalFlowGraphic() {
  const steps = [
    { label: "Agent", icon: Bot },
    { label: "Draft", icon: FileCheck2 },
    { label: "Human Approval", icon: UserCheck },
    { label: "Action", icon: Zap },
  ];
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-2">
      {steps.map((step, index) => (
        <div key={step.label} className="flex items-center gap-2">
          <div
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[11px] font-medium",
              step.label === "Human Approval"
                ? "border-warning/40 bg-warning/10 text-warning"
                : "border-white/10 bg-white/[0.04] text-white/85",
            )}
          >
            <step.icon className="size-3" aria-hidden="true" />
            {step.label}
          </div>
          {index < steps.length - 1 && <ArrowRight className="size-3 text-white/25" aria-hidden="true" />}
        </div>
      ))}
    </div>
  );
}

const MODELS = [
  { name: "Crazydou Local", status: "mock" as const },
  { name: "Ollama", status: "not_configured" as const },
  { name: "OpenAI", status: "not_configured" as const },
  { name: "Anthropic", status: "not_configured" as const },
  { name: "Gemini", status: "not_configured" as const },
];

export function ModelBadgeRow() {
  return (
    <div className="flex flex-wrap gap-1.5 py-2">
      {MODELS.map((model) => (
        <StatusBadge
          key={model.name}
          label={model.name}
          tone={model.status === "mock" ? "purple" : "neutral"}
          className="border-white/10 bg-white/[0.04] text-white/80"
        />
      ))}
    </div>
  );
}
