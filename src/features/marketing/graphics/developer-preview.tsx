import { CheckCircle2, GitBranch, GitPullRequest } from "lucide-react";

export function DeveloperPreviewVisual() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-black/40 px-3 py-2 text-xs text-white/60">
        <GitBranch className="size-3.5" />
        <span className="font-mono">feature/checkout-fix-142</span>
      </div>
      <div className="rounded-lg border border-white/10 bg-black/60 p-3 font-mono text-[11px] leading-relaxed text-white/70">
        <p><span className="text-accent-cyan">$</span> crazydou agent run --task issue-142</p>
        <p className="text-white/40">→ implementing scoped fix…</p>
        <p className="text-white/40">→ running test suite…</p>
        <p className="flex items-center gap-1.5 text-success">
          <CheckCircle2 className="size-3" /> 24 passed, 0 failed
        </p>
        <p className="text-white/40">→ opening pull request…</p>
      </div>
      <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-white/80">
        <GitPullRequest className="size-3.5 text-accent-purple" />
        Fix checkout total rounding — reviewed by QA Agent
      </div>
    </div>
  );
}
