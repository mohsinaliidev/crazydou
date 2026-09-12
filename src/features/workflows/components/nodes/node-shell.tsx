import type { ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { RunStatus } from "@/components/shared/run-status";
import { renderIcon } from "@/lib/icon-registry";
import { cn } from "@/lib/utils";
import type { ExecutionStatus, NodeAccent } from "@/types";

export const ACCENT_CLASSES: Record<NodeAccent, string> = {
  neutral: "bg-muted text-muted-foreground",
  purple: "bg-accent-purple/15 text-accent-purple",
  indigo: "bg-accent-indigo/15 text-accent-indigo",
  blue: "bg-accent-blue/15 text-accent-blue",
  cyan: "bg-accent-cyan/15 text-accent-cyan",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
};

export function NodeShell({
  icon,
  accent,
  label,
  selected,
  status,
  hasError,
  className,
  children,
}: {
  icon: string;
  accent: NodeAccent;
  label: string;
  selected?: boolean;
  status?: ExecutionStatus;
  hasError?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative min-w-44 rounded-lg border bg-surface-raised text-sm shadow-sm transition-colors duration-[var(--duration-fast)]",
        selected ? "border-accent-purple ring-2 ring-accent-purple/25" : "border-border",
        status === "running" && "border-accent-blue/60 shadow-[0_0_0_3px_rgba(56,132,255,0.15)] animate-pulse",
        status === "success" && "border-success/50",
        className,
      )}
    >
      {hasError && (
        <span className="absolute -right-1.5 -top-1.5 flex size-4 items-center justify-center rounded-full bg-danger text-danger-foreground">
          <AlertTriangle className="size-2.5" aria-hidden="true" />
        </span>
      )}
      <div className="flex items-center gap-2 px-2.5 py-2">
        <span className={cn("flex size-6 shrink-0 items-center justify-center rounded-md", ACCENT_CLASSES[accent])}>
          {renderIcon(icon, { className: "size-3.5", "aria-hidden": "true" })}
        </span>
        <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
        {status && status !== "idle" ? <RunStatus status={status} showLabel={false} /> : null}
      </div>
      {children}
    </div>
  );
}
