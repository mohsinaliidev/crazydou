"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

const SEVEN_DAY = [12, 18, 14, 22, 19, 27, 24];
const THIRTY_DAY = [
  8, 10, 9, 14, 12, 16, 18, 15, 17, 20, 19, 22, 21, 24, 23, 26, 25, 28, 27, 24, 22, 25, 27, 30, 28, 31, 29, 27, 24, 26,
];

const WIDTH = 480;
const HEIGHT = 96;

function buildPath(values: number[]) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const stepX = WIDTH / (values.length - 1);

  const points = values.map((value, index) => {
    const x = index * stepX;
    const y = HEIGHT - ((value - min) / range) * (HEIGHT - 12) - 6;
    return [x, y] as const;
  });

  const line = points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const area = `${line} L${WIDTH},${HEIGHT} L0,${HEIGHT} Z`;
  return { line, area };
}

export function ActivityChart() {
  const [range, setRange] = useState<"7d" | "30d">("7d");
  const values = range === "7d" ? SEVEN_DAY : THIRTY_DAY;
  const { line, area } = buildPath(values);

  return (
    <section className="rounded-lg border border-border bg-surface p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Runs over time</h2>
        <div className="flex items-center gap-1 rounded-md border border-border p-0.5 text-xs">
          {(["7d", "30d"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRange(option)}
              className={cn(
                "rounded px-2 py-1 transition-colors duration-[var(--duration-fast)]",
                range === option ? "bg-accent-purple/10 text-accent-purple" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="mt-3 h-24 w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id="activity-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent-purple)" stopOpacity="0.25" />
            <stop offset="100%" stopColor="var(--accent-purple)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#activity-gradient)" />
        <path d={line} fill="none" stroke="var(--accent-purple)" strokeWidth="1.5" />
      </svg>
    </section>
  );
}
