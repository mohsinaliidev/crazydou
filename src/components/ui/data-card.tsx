import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { cn } from "cn";
import { GlassCard } from "@/components/ui/glass-card";

interface DataCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  changePct?: number;
  hint?: string;
  accentClassName?: string;
  className?: string;
}

/** Stat tile for hero/summary rows — glass surface, icon chip, optional trend. */
function DataCard({ label, value, icon: Icon, changePct, hint, accentClassName, className }: DataCardProps) {
  const isFlat = changePct === undefined || changePct === 0;
  const isUp = (changePct ?? 0) > 0;
  const TrendIcon = isFlat ? Minus : isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <GlassCard className={cn("flex items-start gap-3 p-4", className)}>
      {Icon ? (
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-purple/15 text-accent-purple",
            accentClassName,
          )}
        >
          <Icon className="size-4" aria-hidden="true" />
        </span>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-xl font-semibold tracking-tight">{value}</p>
        {changePct !== undefined || hint ? (
          <div className="mt-0.5 flex items-center gap-1 text-xs">
            {changePct !== undefined && (
              <>
                <TrendIcon
                  className={cn("size-3", isFlat ? "text-muted-foreground" : isUp ? "text-success" : "text-danger")}
                />
                <span className={cn(isFlat ? "text-muted-foreground" : isUp ? "text-success" : "text-danger")}>
                  {Math.abs(changePct)}%
                </span>
              </>
            )}
            {hint && <span className="text-muted-foreground">{hint}</span>}
          </div>
        ) : null}
      </div>
    </GlassCard>
  );
}

export { DataCard };
