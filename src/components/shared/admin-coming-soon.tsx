import { Construction } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";

export function AdminComingSoon({ title, description }: { title: string; description: string }) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <div className="p-4 sm:p-6">
        <EmptyState icon={Construction} title="Scoped for Phase 2" description="This admin surface is planned but not built yet." />
      </div>
    </div>
  );
}
