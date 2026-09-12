import { cn } from "@/lib/utils";

interface InfiniteMarqueeProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
  getKey: (item: T, index: number) => string;
  direction?: "left" | "right";
  /** Seconds per full loop. */
  speed?: number;
  pauseOnHover?: boolean;
  fadeEdges?: boolean;
  gap?: number;
  className?: string;
}

/**
 * A seamless, GPU-friendly (transform-only) infinite scrolling row — used
 * for the integration showcase and any future logo/connector rail. Renders
 * the item list twice back-to-back and animates a -50% translate so the
 * loop point is invisible. See skills/ui-design-system/SKILL.md motion
 * rules and globals.css's .animate-marquee-{left,right}.
 */
export function InfiniteMarquee<T>({
  items,
  renderItem,
  getKey,
  direction = "left",
  speed = 40,
  pauseOnHover = true,
  fadeEdges = true,
  gap = 12,
  className,
}: InfiniteMarqueeProps<T>) {
  const doubled = [...items, ...items];

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={
        fadeEdges
          ? { maskImage: "linear-gradient(to right, transparent, black 8%, black 92%, transparent)" }
          : undefined
      }
    >
      <div
        className={cn(
          "flex w-max",
          pauseOnHover && "marquee-track",
          direction === "left" ? "animate-marquee-left" : "animate-marquee-right",
        )}
        style={{ gap, animationDuration: `${speed}s` }}
      >
        {doubled.map((item, index) => (
          <div key={getKey(item, index)} className="shrink-0">
            {renderItem(item, index)}
          </div>
        ))}
      </div>
    </div>
  );
}
