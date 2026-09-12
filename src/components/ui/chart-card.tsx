import type { ReactNode } from "react";
import { cn } from "cn";

interface ChartCardProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Titled container for a chart body — keeps chart components focused on drawing. */
function ChartCard({ title, description, actions, children, className }: ChartCardProps) {
  return (
    <div className={cn("rounded-lg border border-border bg-surface p-4", className)}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium">{title}</h3>
          {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
        </div>
        {actions}
      </div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

interface BarChartProps {
  data: { label: string; value: number }[];
  className?: string;
  barClassName?: string;
  valueFormatter?: (value: number) => string;
}

/** Minimal dependency-free bar chart — no charting library needed for this scale. */
function BarChart({ data, className, barClassName, valueFormatter }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className={cn("flex h-28 items-end gap-1.5", className)}>
      {data.map((point) => {
        const heightPct = Math.max((point.value / max) * 100, 4);
        return (
          <div key={point.label} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-full w-full items-end">
              <div
                className={cn("w-full rounded-t-sm bg-accent-purple/70 transition-[height]", barClassName)}
                style={{ height: `${heightPct}%` }}
                title={`${point.label}: ${valueFormatter ? valueFormatter(point.value) : point.value}`}
              />
            </div>
            <span className="text-[10px] text-muted-foreground">{point.label}</span>
          </div>
        );
      })}
    </div>
  );
}

interface RingChartProps {
  percent: number;
  label?: string;
  className?: string;
  ringClassName?: string;
}

/** Small circular progress indicator (e.g. success rate) — pure SVG. */
function RingChart({ percent, label, className, ringClassName }: RingChartProps) {
  const clamped = Math.min(Math.max(percent, 0), 100);
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className={cn("relative flex size-24 items-center justify-center", className)}>
      <svg viewBox="0 0 80 80" className="size-24 -rotate-90">
        <circle cx="40" cy="40" r={radius} strokeWidth="8" className="fill-none stroke-border" />
        <circle
          cx="40"
          cy="40"
          r={radius}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={cn("fill-none stroke-success transition-[stroke-dashoffset]", ringClassName)}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-lg font-semibold tracking-tight">{Math.round(clamped)}%</span>
        {label ? <span className="text-[10px] text-muted-foreground">{label}</span> : null}
      </div>
    </div>
  );
}

export { ChartCard, BarChart, RingChart };
