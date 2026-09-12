"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Bot, Loader2, Mic, Paperclip, Sparkles, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSendAssistantMessage } from "@/features/assistant/api/hooks";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  workflowId?: string;
}

const SUGGESTIONS = [
  "Build an SEO content workflow",
  "Explain why my last run failed",
  "Draft a lead qualification automation",
  "Suggest improvements for my top workflow",
];

export function AssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const sendMessage = useSendAssistantMessage();
  const router = useRouter();

  async function submit(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((prev) => [...prev, { id: `msg-${Date.now()}-user`, role: "user", text: trimmed }]);
    setDraft("");
    const result = await sendMessage.mutateAsync(trimmed);
    setMessages((prev) => [
      ...prev,
      { id: `msg-${Date.now()}-assistant`, role: "assistant", text: result.reply, workflowId: result.workflowId },
    ]);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void submit(draft);
  }

  const hasConversation = messages.length > 0;

  return (
    <div className="mx-auto flex h-full w-full max-w-3xl flex-col px-4 py-6 sm:px-6">
      {!hasConversation ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-purple/20 to-accent-blue/15 text-accent-purple">
            <Sparkles className="size-6" />
          </span>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Ask Crazydou anything</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Build workflows, explain errors, analyze data, and get suggestions — in plain English.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => submit(suggestion)}
                className="rounded-full border border-border bg-surface px-3 py-1.5 text-xs text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:border-border-strong hover:text-foreground"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 space-y-4 overflow-y-auto py-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex gap-2.5 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
              {message.role === "assistant" && (
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-purple/15 text-accent-purple">
                  <Bot className="size-3.5" />
                </span>
              )}
              <div className="max-w-[85%]">
                <div
                  className={`rounded-xl px-3.5 py-2.5 text-sm ${
                    message.role === "user" ? "bg-accent-purple text-white" : "bg-surface-raised text-foreground"
                  }`}
                >
                  {message.text}
                </div>
                {message.workflowId && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2 gap-1.5"
                    onClick={() => router.push(`/automations/${message.workflowId}`)}
                  >
                    Open workflow <ArrowRight className="size-3.5" />
                  </Button>
                )}
              </div>
              {message.role === "user" && (
                <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <User className="size-3.5" />
                </span>
              )}
            </div>
          ))}
          {sendMessage.isPending && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="size-3 animate-spin" /> Crazydou is thinking…
            </div>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-2 flex items-center gap-1.5 rounded-xl border border-border bg-surface p-2">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Attach a file" disabled>
          <Paperclip className="size-4" />
        </Button>
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask Crazydou anything…"
          className="flex-1 border-none bg-transparent shadow-none focus-visible:ring-0"
        />
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Voice input" disabled>
          <Mic className="size-4" />
        </Button>
        <Button type="submit" size="icon-sm" disabled={sendMessage.isPending || !draft.trim()} aria-label="Send">
          <ArrowRight className="size-4" />
        </Button>
      </form>
    </div>
  );
}
