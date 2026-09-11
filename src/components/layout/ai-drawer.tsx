"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useComposeFlow } from "@/features/workflows/api/hooks";
import { useUiStore } from "@/lib/store/ui-store";

const SUGGESTIONS = [
  "Build an SEO content workflow",
  "Create a product launch video",
  "Build a Meta Ads workflow",
  "Create a China social publishing workflow",
  "Review my GitHub repository",
];

export function AiDrawer() {
  const open = useUiStore((s) => s.isAiDrawerOpen);
  const setOpen = useUiStore((s) => s.setAiDrawerOpen);
  const prefill = useUiStore((s) => s.aiPrefillPrompt);

  return (
    <Sheet open={open} onOpenChange={(next) => setOpen(next)}>
      <SheetContent side="right" className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="size-4 text-accent-purple" /> Crazydou AI
          </SheetTitle>
          <SheetDescription>What do you want Crazydou to do?</SheetDescription>
        </SheetHeader>
        {/* Remounted per open cycle so the prefill seeds initial state without an effect. */}
        <AiDrawerBody key={open ? `open-${prefill ?? ""}` : "closed"} initialPrompt={open ? prefill ?? "" : ""} onClose={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}

function AiDrawerBody({ initialPrompt, onClose }: { initialPrompt: string; onClose: () => void }) {
  const router = useRouter();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [result, setResult] = useState<{ workflowId: string; summary: string } | null>(null);
  const compose = useComposeFlow();

  async function handleSubmit(value: string) {
    if (!value.trim()) return;
    setResult(null);
    const response = await compose.mutateAsync(value);
    setResult(response);
  }

  return (
    <div className="flex-1 space-y-4 overflow-y-auto px-4">
      <Textarea
        value={prompt}
        onChange={(event) => setPrompt(event.target.value)}
        placeholder="e.g. Build an SEO content workflow"
        className="min-h-24"
      />
      <Button
        className="w-full gap-1.5"
        disabled={compose.isPending || !prompt.trim()}
        onClick={() => handleSubmit(prompt)}
      >
        {compose.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
        Generate
      </Button>

      {!result && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">Try one of these</p>
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                setPrompt(suggestion);
                handleSubmit(suggestion);
              }}
              className="block w-full rounded-md border border-border px-3 py-2 text-left text-sm text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover hover:text-foreground"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {result && (
        <div className="space-y-3 rounded-lg border border-accent-purple/25 bg-accent-purple/5 p-3">
          <p className="text-sm">{result.summary}</p>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => {
              onClose();
              router.push(`/automations/${result.workflowId}`);
            }}
          >
            Open workflow <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
    </div>
  );
}
