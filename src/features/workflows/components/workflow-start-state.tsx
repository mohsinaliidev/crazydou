"use client";

import { Library, Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/lib/store/ui-store";

export function WorkflowStartState({
  onAddTrigger,
  onUseTemplate,
}: {
  onAddTrigger: () => void;
  onUseTemplate: () => void;
}) {
  const setAiDrawerOpen = useUiStore((s) => s.setAiDrawerOpen);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-accent-purple/10 text-accent-purple">
        <Zap className="size-6" />
      </div>
      <div>
        <h2 className="text-lg font-medium">Start your automation</h2>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Choose how this workflow begins.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button className="gap-1.5" onClick={onAddTrigger}>
          <Zap className="size-3.5" /> Add Trigger
        </Button>
        <Button variant="outline" className="gap-1.5" onClick={() => setAiDrawerOpen(true)}>
          <Sparkles className="size-3.5" /> Ask Crazydou
        </Button>
        <Button variant="outline" className="gap-1.5" onClick={onUseTemplate}>
          <Library className="size-3.5" /> Use Template
        </Button>
      </div>
    </div>
  );
}
