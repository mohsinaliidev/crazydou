import { WorkflowCard } from "@/features/workflows/components/workflow-card";
import type { WorkflowSummary } from "@/types";

export function AutomationsGridView({ workflows }: { workflows: WorkflowSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {workflows.map((workflow) => (
        <WorkflowCard key={workflow.id} workflow={workflow} />
      ))}
    </div>
  );
}
