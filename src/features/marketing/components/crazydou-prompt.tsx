"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2, Mic, Paperclip, Sparkles, Wrench } from "lucide-react";
import { useComposeFlow } from "@/features/workflows/api/hooks";
import { cn } from "@/lib/utils";

const EXAMPLES = [
  "Create an SEO content automation",
  "Build a product video campaign",
  "Review my GitHub repository",
  "Launch a Meta Ads workflow",
  "Create a Douyin campaign",
  "Research keywords for my website",
  "Generate product images",
  "Create an AI customer support agent",
];

export function CrazydouPrompt({ className }: { className?: string }) {
  const [prompt, setPrompt] = useState("");
  const [exampleIndex, setExampleIndex] = useState(0);
  const compose = useComposeFlow();
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      setExampleIndex((i) => (i + 1) % EXAMPLES.length);
    }, 3200);
    return () => clearInterval(interval);
  }, []);

  async function handleSubmit(value: string) {
    if (!value.trim() || compose.isPending) return;
    const response = await compose.mutateAsync(value);
    router.push(`/automations/${response.workflowId}`);
  }

  return (
    <div className={cn("mx-auto w-full max-w-[820px]", className)}>
      <div className="rounded-2xl border border-border bg-surface p-2 shadow-[0_20px_60px_-24px_rgba(124,58,237,0.22)] backdrop-blur-md">
        <div className="flex items-center gap-2 px-3 pt-2 text-xs font-medium text-muted-foreground">
          <Sparkles className="size-3.5 text-accent-purple" /> Ask Crazydou
        </div>
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSubmit(prompt);
            }
          }}
          placeholder={prompt ? "" : `What do you want Crazydou to do? e.g. "${EXAMPLES[exampleIndex]}"`}
          rows={2}
          className="w-full resize-none bg-transparent px-3 py-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
        <div className="flex items-center gap-1 px-2 pb-2">
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          >
            <Paperclip className="size-3.5" /> Attach
          </button>
          <button
            type="button"
            className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground sm:flex"
          >
            <Sparkles className="size-3.5" /> Model
          </button>
          <button
            type="button"
            className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground sm:flex"
          >
            <Wrench className="size-3.5" /> Tools
          </button>
          <button
            type="button"
            className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-surface-hover hover:text-foreground sm:flex"
            aria-label="Voice input"
          >
            <Mic className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(prompt)}
            disabled={!prompt.trim() || compose.isPending}
            className="ml-auto flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-r from-accent-purple to-accent-blue text-white transition-opacity duration-[var(--duration-fast)] disabled:opacity-40"
            aria-label="Run"
          >
            {compose.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ArrowRight className="size-4" />
            )}
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-1.5">
        {EXAMPLES.slice(0, 4).map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setPrompt(example);
              handleSubmit(example);
            }}
            className="rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover hover:text-foreground"
          >
            {example}
          </button>
        ))}
      </div>
    </div>
  );
}
