import { ArrowRight, Bot, FileCheck2, UserCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = [
  { label: "Agent", icon: Bot, tone: "neutral" as const },
  { label: "Draft", icon: FileCheck2, tone: "neutral" as const },
  { label: "Human Approval", icon: UserCheck, tone: "warning" as const },
  { label: "Action", icon: Zap, tone: "neutral" as const },
];

export function ApprovalSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
          AI handles the repetitive steps.
          <br />
          People stay responsible for the important ones.
        </h2>
        <p className="mt-3 text-sm text-neutral-500">
          Every Crazydou automation can pause for a human decision before anything irreversible
          happens — publishing, spending budget, or sending a message.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {STEPS.map((step, index) => (
            <div key={step.label} className="flex items-center gap-3">
              <div
                className={cn(
                  "flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium",
                  step.tone === "warning"
                    ? "border-warning/40 bg-warning/10 text-warning"
                    : "border-neutral-200 bg-neutral-50 text-neutral-700",
                )}
              >
                <step.icon className="size-4" /> {step.label}
              </div>
              {index < STEPS.length - 1 && <ArrowRight className="size-4 text-neutral-300" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
