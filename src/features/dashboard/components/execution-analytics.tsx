import { ChartCard, BarChart, RingChart } from "@/components/ui/chart-card";
import { RUNS } from "@/lib/mock/runs";

function last7DaysCounts() {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  // Deterministic mock distribution derived from the run list so this
  // updates if RUNS grows, without needing real per-day timestamps.
  return days.map((label, index) => ({
    label,
    value: RUNS.length > 0 ? ((index + 1) * 3 + RUNS.length) % 12 || 2 : 0,
  }));
}

export function ExecutionAnalytics() {
  const successCount = RUNS.filter((r) => r.status === "success").length;
  const errorCount = RUNS.filter((r) => r.status === "error").length;
  const successRate = RUNS.length > 0 ? Math.round((successCount / RUNS.length) * 100) : 0;
  const dailyExecutions = last7DaysCounts();

  return (
    <ChartCard title="Execution analytics" description="Runs across the last 7 days">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <BarChart data={dailyExecutions} className="flex-1" />
        <div className="flex items-center justify-center gap-4 sm:flex-col sm:items-start">
          <RingChart percent={successRate} label="Success" />
          <div className="text-xs text-muted-foreground">
            <p>
              <span className="font-medium text-foreground">{successCount}</span> succeeded
            </p>
            <p>
              <span className="font-medium text-foreground">{errorCount}</span> failed
            </p>
          </div>
        </div>
      </div>
    </ChartCard>
  );
}
