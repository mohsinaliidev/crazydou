export interface Metric {
  label: string;
  value: string;
  hint?: string;
}

export function MetricStrip({ metrics }: { metrics: Metric[] }) {
  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3 lg:grid-cols-6">
      {metrics.map((metric) => (
        <div key={metric.label} className="bg-surface px-4 py-3">
          <p className="text-xs text-muted-foreground">{metric.label}</p>
          <p className="mt-1 text-lg font-semibold tracking-tight">{metric.value}</p>
          {metric.hint ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{metric.hint}</p>
          ) : null}
        </div>
      ))}
    </div>
  );
}
