import {
  CheckCircle2,
  CircleDashed,
  CircleSlash,
  Clock,
  Hourglass,
  Loader2,
  SkipForward,
  TriangleAlert,
  UserCheck,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ExecutionStatus } from "@/types";

const STATUS_META: Record<
  ExecutionStatus,
  { label: string; icon: LucideIcon; className: string; spin?: boolean }
> = {
  idle: { label: "Idle", icon: CircleDashed, className: "text-muted-foreground" },
  queued: { label: "Queued", icon: Hourglass, className: "text-muted-foreground" },
  running: { label: "Running", icon: Loader2, className: "text-accent-blue", spin: true },
  success: { label: "Success", icon: CheckCircle2, className: "text-success" },
  warning: { label: "Warning", icon: TriangleAlert, className: "text-warning" },
  error: { label: "Error", icon: XCircle, className: "text-danger" },
  waiting: { label: "Waiting", icon: Clock, className: "text-muted-foreground" },
  waiting_approval: { label: "Waiting for approval", icon: UserCheck, className: "text-warning" },
  skipped: { label: "Skipped", icon: SkipForward, className: "text-muted-foreground" },
  cancelled: { label: "Cancelled", icon: CircleSlash, className: "text-muted-foreground" },
};

export function RunStatus({
  status,
  showLabel = true,
  className,
}: {
  status: ExecutionStatus;
  showLabel?: boolean;
  className?: string;
}) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", meta.className, className)}>
      <Icon className={cn("size-3.5", meta.spin && "animate-spin")} aria-hidden="true" />
      {showLabel ? meta.label : null}
      <span className="sr-only">{!showLabel ? meta.label : null}</span>
    </span>
  );
}
