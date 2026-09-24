"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { chatApi } from "@/features/chat/api/client";
import { useConversations, useDeleteConversation } from "@/features/chat/api/hooks";
import { MarkdownMessage } from "@/features/chat/components/markdown-message";

interface LocalMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
}

export function ChatApp({
  userName,
  initialConversationId,
}: {
  userName: string;
  initialConversationId: string | null;
}) {
  const router = useRouter();
  const { data: conversations = [] } = useConversations();
  const deleteConversation = useDeleteConversation();

  const [activeId, setActiveId] = useState<string | null>(initialConversationId);
  const [messages, setMessages] = useState<LocalMessage[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [loadingConversation, setLoadingConversation] = useState(Boolean(initialConversationId));
  const scrollRef = useRef<HTMLDivElement>(null);
  const skipNextFetchRef = useRef<string | null>(null);

  useEffect(() => {
    if (!initialConversationId) return;
    if (skipNextFetchRef.current === initialConversationId) {
      skipNextFetchRef.current = null;
      return; // we already have the right local state — see sendMessage()
    }
    let cancelled = false;
    chatApi.getConversation(initialConversationId).then((conversation) => {
      if (cancelled) return;
      setMessages(conversation.messages);
      setLoadingConversation(false);
    });
    return () => {
      cancelled = true;
    };
  }, [initialConversationId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  function openConversation(id: string) {
    if (id === activeId) return;
    setActiveId(id);
    setMessages([]);
    setLoadingConversation(true);
    router.push(`/chat/${id}`);
  }

  function startNewChat() {
    router.push("/chat");
    setActiveId(null);
    setMessages([]);
  }

  async function handleDelete(id: string, e: React.MouseEvent) {
    e.stopPropagation();
    await deleteConversation.mutateAsync(id);
    if (id === activeId) startNewChat();
  }

  async function sendMessage() {
    const content = input.trim();
    if (!content || isStreaming) return;
    setInput("");

    let conversationId = activeId;
    if (!conversationId) {
      const conversation = await chatApi.createConversation();
      conversationId = conversation.id;
      setActiveId(conversationId);
      // The URL change below re-renders the page with a new
      // initialConversationId, which would otherwise trigger the
      // load-on-mount effect to re-fetch mid-stream and clobber the
      // in-progress reply with a stale snapshot from before it existed.
      skipNextFetchRef.current = conversationId;
      router.push(`/chat/${conversationId}`);
    }

    const userMessage: LocalMessage = { id: `local-${Date.now()}`, role: "USER", content };
    const assistantMessage: LocalMessage = { id: `local-${Date.now()}-a`, role: "ASSISTANT", content: "" };
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsStreaming(true);

    try {
      await chatApi.sendMessage(conversationId, content, (chunk) => {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, content: last.content + chunk };
          return next;
        });
      });
    } finally {
      setIsStreaming(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <aside className="flex w-64 shrink-0 flex-col gap-2 border-r border-black/10 p-3 dark:border-white/10">
        <div className="flex items-center gap-2 px-1 pb-2">
          <Sparkles className="size-4 text-accent-purple" />
          <span className="text-sm font-semibold">Crazy Dou Chat</span>
        </div>

        <button
          onClick={startNewChat}
          className="flex items-center gap-2 rounded-md border border-black/15 px-3 py-2 text-sm hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/5"
        >
          <Plus className="size-4" /> New chat
        </button>

        <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => openConversation(c.id)}
              className={`group flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm hover:bg-black/5 dark:hover:bg-white/5 ${
                c.id === activeId ? "bg-black/5 dark:bg-white/10" : ""
              }`}
            >
              <span className="truncate">{c.title ?? "New conversation"}</span>
              <button
                onClick={(e) => handleDelete(c.id, e)}
                className="shrink-0 opacity-0 group-hover:opacity-100"
                aria-label="Delete conversation"
              >
                <Trash2 className="size-3.5 text-black/40 hover:text-red-500 dark:text-white/40" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-black/10 pt-3 text-sm dark:border-white/10">
          <span className="truncate text-black/60 dark:text-white/60">{userName}</span>
          <button onClick={() => signOut({ callbackUrl: "/login" })} className="shrink-0 underline">
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex flex-1 flex-col">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {loadingConversation ? (
              <div className="flex justify-center py-20">
                <Loader2 className="size-5 animate-spin text-black/40 dark:text-white/40" />
              </div>
            ) : messages.length === 0 ? (
              <p className="mt-20 text-center text-black/40 dark:text-white/40">
                Ask anything — powered by your self-hosted Ollama model.
              </p>
            ) : (
              messages.map((m) => (
                <div key={m.id} className={`flex ${m.role === "USER" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                      m.role === "USER"
                        ? "bg-foreground text-background"
                        : "bg-black/[.04] dark:bg-white/[.06]"
                    }`}
                  >
                    {m.role === "USER" ? (
                      <p className="whitespace-pre-wrap">{m.content}</p>
                    ) : m.content ? (
                      <MarkdownMessage content={m.content} />
                    ) : (
                      <span className="text-black/40 dark:text-white/40">…</span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="border-t border-black/10 p-4 dark:border-white/10">
          <div className="mx-auto flex max-w-3xl items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Crazy Dou…"
              rows={1}
              className="flex-1 resize-none rounded-xl border border-black/15 bg-transparent px-4 py-3 outline-none focus:border-black/40 dark:border-white/15 dark:focus:border-white/40"
            />
            <button
              onClick={sendMessage}
              disabled={isStreaming || !input.trim()}
              className="rounded-xl bg-foreground px-4 py-3 font-medium text-background disabled:opacity-40"
            >
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
