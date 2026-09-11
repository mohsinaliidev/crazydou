"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useComposeFlow } from "@/features/workflows/api/hooks";

const EXAMPLES = [
  "Build an SEO content workflow",
  "Create a product launch video",
  "Analyze my website",
  "Build a Meta Ads workflow",
  "Create a Douyin content workflow",
  "Review my GitHub repository",
];

export function DashboardComposer() {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState<{ workflowId: string; summary: string } | null>(null);
  const compose = useComposeFlow();
  const router = useRouter();

  async function handleSubmit(value: string) {
    if (!value.trim()) return;
    const response = await compose.mutateAsync(value);
    setResult(response);
  }

  return (
    <section className="rounded-lg border border-border bg-surface p-4 sm:p-5">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Sparkles className="size-4 text-accent-purple" />
        What do you want Crazydou to do?
      </div>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          placeholder="Describe a workflow, agent, or task…"
          className="min-h-10 flex-1 resize-none sm:min-h-0"
          rows={1}
        />
        <Button
          className="gap-1.5 sm:self-start"
          disabled={compose.isPending || !prompt.trim()}
          onClick={() => handleSubmit(prompt)}
        >
          {compose.isPending ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
          Build
        </Button>
      </div>

      {result ? (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-accent-purple/25 bg-accent-purple/5 px-3 py-2 text-sm">
          <span>{result.summary}</span>
          <Button size="sm" variant="outline" onClick={() => router.push(`/automations/${result.workflowId}`)}>
            Open workflow
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => {
                setPrompt(example);
                handleSubmit(example);
              }}
              className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover hover:text-foreground"
            >
              {example}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
