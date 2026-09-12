"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MiniWorkflow } from "@/components/shared/mini-workflow";
import { StatusBadge } from "@/components/shared/status-badge";
import { useInstallTemplate } from "@/features/templates/api/hooks";
import { getWorkflow } from "@/lib/mock/workflows";
import type { TemplateRecord } from "@/types";

export function MarketplaceTemplateCard({ template }: { template: TemplateRecord }) {
  const [installed, setInstalled] = useState(false);
  const installTemplate = useInstallTemplate();
  const router = useRouter();
  const sourceWorkflow = getWorkflow(template.workflowId);

  async function handleInstall() {
    const workflow = await installTemplate.mutateAsync(template.id);
    setInstalled(true);
    toast.success(`Installed "${template.name}"`, {
      action: { label: "Open", onClick: () => router.push(`/automations/${workflow.id}`) },
    });
  }

  return (
    <div className="flex flex-col rounded-lg border border-border bg-surface p-4 transition-colors duration-[var(--duration-fast)] hover:border-border-strong">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium">{template.name}</p>
        <StatusBadge label={template.category} tone="purple" />
      </div>
      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{template.description}</p>

      {sourceWorkflow && (
        <div className="mt-3 overflow-x-hidden rounded-md border border-border bg-background p-2.5">
          <MiniWorkflow nodes={sourceWorkflow.nodes.slice(0, 4)} edges={[]} tone="light" className="text-[10px]" />
        </div>
      )}

      <p className="mt-3 text-[11px] text-muted-foreground">Requires: {template.requiredApps.join(", ")}</p>

      <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Star className="size-3 fill-warning text-warning" /> {template.rating.toFixed(1)}
        </span>
        <span>{template.usageCount.toLocaleString()} installs</span>
      </div>

      <Button
        size="sm"
        className="mt-3 gap-1.5"
        onClick={handleInstall}
        disabled={installTemplate.isPending || installed}
      >
        {installTemplate.isPending ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Download className="size-3.5" />
        )}
        {installed ? "Installed" : "Install"}
      </Button>
    </div>
  );
}
