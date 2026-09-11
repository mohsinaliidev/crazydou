import { Construction } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { EmptyState } from "@/components/shared/empty-state";

export function ComingSoonPage({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="p-4 sm:p-6">
        <EmptyState
          icon={Construction}
          title="This studio is on the Phase 2 roadmap"
          description="The primitives it needs (projects, connections, agents, workflows) already exist — this screen's specialized UX is scoped for the next build phase."
        />
      </div>
    </div>
  );
}
