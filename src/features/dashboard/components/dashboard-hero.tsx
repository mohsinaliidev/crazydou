"use client";

import { useMemo } from "react";
import { Bot, CheckCircle2, Clock, TrendingUp, Zap } from "lucide-react";
import { DataCard } from "@/components/ui/data-card";
import { AGENTS } from "@/lib/mock/agents";
import { RUNS } from "@/lib/mock/runs";
import { WORKFLOWS } from "@/lib/mock/workflows";

function greeting(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function DashboardHero({ name = "Abdullah" }: { name?: string }) {
  const stats = useMemo(() => {
    const activeAutomations = WORKFLOWS.filter((w) => w.status === "active").length;
    const runningAgents = AGENTS.filter((a) => a.status === "ready" && a.recentActivity).length;
    const successCount = RUNS.filter((r) => r.status === "success").length;
    const successRate = RUNS.length > 0 ? Math.round((successCount / RUNS.length) * 100) : 0;
    const tasksCompleted = RUNS.filter((r) => r.status === "success" || r.status === "error").length;
    const timeSavedHours = Math.round((tasksCompleted * 22) / 60);

    return { activeAutomations, runningAgents, successRate, tasksCompleted, timeSavedHours };
  }, []);

  const hour = new Date().getHours();

  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-surface p-5 sm:p-6">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(50% 80% at 15% 0%, color-mix(in oklch, var(--accent-purple) 12%, transparent), transparent 70%), radial-gradient(40% 60% at 100% 20%, color-mix(in oklch, var(--accent-blue) 10%, transparent), transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div className="relative">
        <h1 className="text-xl font-semibold tracking-tight">
          {greeting(hour)}, {name} <span aria-hidden="true">👋</span>
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Your AI workspace is running smoothly.</p>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          <DataCard
            label="Active automations"
            value={String(stats.activeAutomations)}
            icon={Zap}
            accentClassName="bg-accent-purple/15 text-accent-purple"
          />
          <DataCard
            label="Running agents"
            value={String(stats.runningAgents)}
            icon={Bot}
            accentClassName="bg-accent-indigo/15 text-accent-indigo"
          />
          <DataCard
            label="Success rate"
            value={`${stats.successRate}%`}
            icon={TrendingUp}
            accentClassName="bg-success/15 text-success"
          />
          <DataCard
            label="Tasks completed"
            value={String(stats.tasksCompleted)}
            icon={CheckCircle2}
            accentClassName="bg-accent-blue/15 text-accent-blue"
            hint="7d"
          />
          <DataCard
            label="Time saved"
            value={`${stats.timeSavedHours}h`}
            icon={Clock}
            accentClassName="bg-accent-cyan/15 text-accent-cyan"
            hint="est."
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </div>
    </div>
  );
}
