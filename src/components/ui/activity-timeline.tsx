import type { LucideIcon } from "lucide-react";
import { Circle } from "lucide-react";
import { cn } from "cn";

export interface ActivityTimelineItem {
  id: string;
  time: string;
  title: string;
  description?: string;
  icon?: LucideIcon;
  tone?: "neutral" | "success" | "warning" | "danger" | "info";
}

const TONE_CLASSES: Record<NonNullable<ActivityTimelineItem["tone"]>, string> = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
  info: "bg-accent-blue/15 text-accent-blue",
};

/** Vertical timeline of timestamped events — dashboard activity feed, automation history, etc. */
function ActivityTimeline({ items, className }: { items: ActivityTimelineItem[]; className?: string }) {
  if (items.length === 0) {
    return <p className="text-xs text-muted-foreground">No activity yet.</p>;
  }

  return (
    <ol className={cn("space-y-0", className)}>
      {items.map((item, index) => {
        const Icon = item.icon ?? Circle;
        const isLast = index === items.length - 1;
        return (
          <li key={item.id} className="relative flex gap-3 pb-4 last:pb-0">
            {!isLast && <span className="absolute top-6 left-[13px] h-full w-px bg-border" aria-hidden="true" />}
            <span
              className={cn(
                "z-10 flex size-6.5 shrink-0 items-center justify-center rounded-full",
                TONE_CLASSES[item.tone ?? "neutral"],
              )}
            >
              <Icon className="size-3" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className="text-sm font-medium">{item.title}</p>
                <span className="shrink-0 text-[11px] text-muted-foreground">{item.time}</span>
              </div>
              {item.description ? (
                <p className="mt-0.5 text-xs text-muted-foreground">{item.description}</p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export { ActivityTimeline };
