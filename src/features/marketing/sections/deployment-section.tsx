import { Cloud, Container, Laptop, Lock, Server } from "lucide-react";
import { StatusBadge } from "@/components/shared/status-badge";

const OPTIONS = [
  { label: "Local models", icon: Laptop, status: "Available (mock)" },
  { label: "Cloud models", icon: Cloud, status: "Bring your own key" },
  { label: "Your server", icon: Server, status: "Planned" },
  { label: "Crazydou Cloud", icon: Cloud, status: "Planned" },
  { label: "Container", icon: Container, status: "Planned" },
  { label: "Private infrastructure", icon: Lock, status: "Planned" },
];

export function DeploymentSection() {
  return (
    <section className="border-t border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Deploy where your work needs to run.
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Crazydou is built to run against local models today, with room for cloud and
          self-hosted deployment as the platform matures.
        </p>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {OPTIONS.map((option) => (
            <div
              key={option.label}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3 text-left shadow-sm"
            >
              <span className="flex items-center gap-2.5 text-sm text-foreground">
                <option.icon className="size-4 text-muted-foreground" aria-hidden="true" />
                {option.label}
              </span>
              <StatusBadge
                label={option.status}
                tone={option.status.startsWith("Available") ? "purple" : "neutral"}
                className="border-border bg-surface-hover text-muted-foreground"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
