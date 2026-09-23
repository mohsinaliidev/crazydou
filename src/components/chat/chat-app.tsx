"use client";

import { useEffect, useRef, useState } from "react";
import { signOut } from "next-auth/react";

interface ConversationSummary {
  id: string;
  title: string | null;
  updatedAt: string;
}

interface Message {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
}

export function ChatApp({ userName }: { userName: string }) {
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function loadConversations() {
    const res = await fetch("/api/chat");
    const data = await res.json();
    setConversations(data.conversations ?? []);
  }

  async function openConversation(id: string) {
    setActiveId(id);
    const res = await fetch(`/api/chat/${id}`);
    const data = await res.json();
    setMessages(data.conversation?.messages ?? []);
  }

  function startNewChat() {
    setActiveId(null);
    setMessages([]);
  }

  async function sendMessage() {
    const content = input.trim();
    if (!content || isStreaming) return;
    setInput("");

    let conversationId = activeId;
    if (!conversationId) {
      const res = await fetch("/api/chat", { method: "POST" });
      const data = await res.json();
      conversationId = data.conversation.id;
      setActiveId(conversationId);
    }

    const userMessage: Message = { id: `local-${Date.now()}`, role: "USER", content };
    const assistantMessage: Message = { id: `local-${Date.now()}-a`, role: "ASSISTANT", content: "" };
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsStreaming(true);

    const res = await fetch(`/api/chat/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content }),
    });

    if (!res.body) {
      setIsStreaming(false);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      setMessages((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        next[next.length - 1] = { ...last, content: last.content + chunk };
        return next;
      });
    }

    setIsStreaming(false);
    loadConversations();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="flex flex-1 h-screen overflow-hidden">
      <aside className="w-64 shrink-0 border-r border-black/10 dark:border-white/10 flex flex-col p-3 gap-2">
        <button
          onClick={startNewChat}
          className="rounded-md border border-black/15 dark:border-white/15 px-3 py-2 text-sm text-left hover:bg-black/5 dark:hover:bg-white/5"
        >
          + New chat
        </button>

        <div className="flex-1 overflow-y-auto flex flex-col gap-1 mt-2">
          {conversations.map((c) => (
            <button
              key={c.id}
              onClick={() => openConversation(c.id)}
              className={`truncate rounded-md px-3 py-2 text-sm text-left hover:bg-black/5 dark:hover:bg-white/5 ${
                c.id === activeId ? "bg-black/5 dark:bg-white/10" : ""
              }`}
            >
              {c.title ?? "New conversation"}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-black/10 dark:border-white/10 pt-3 text-sm">
          <span className="truncate text-black/60 dark:text-white/60">{userName}</span>
          <button onClick={() => signOut({ callbackUrl: "/login" })} className="underline shrink-0">
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-2xl mx-auto flex flex-col gap-4">
            {messages.length === 0 && (
              <p className="text-center text-black/40 dark:text-white/40 mt-20">
                Ask anything — powered by your self-hosted Ollama model.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "USER" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2 whitespace-pre-wrap ${
                    m.role === "USER"
                      ? "bg-foreground text-background"
                      : "bg-black/5 dark:bg-white/10"
                  }`}
                >
                  {m.content || (isStreaming ? "…" : "")}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-black/10 dark:border-white/10 p-4">
          <div className="max-w-2xl mx-auto flex gap-2 items-end">
            <textarea
              id="chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Message Crazy Dou…"
              rows={1}
              className="flex-1 resize-none rounded-xl border border-black/15 dark:border-white/15 bg-transparent px-4 py-3 outline-none focus:border-black/40 dark:focus:border-white/40"
            />
            <button
              onClick={sendMessage}
              disabled={isStreaming || !input.trim()}
              className="rounded-xl bg-foreground text-background px-4 py-3 font-medium disabled:opacity-40"
            >
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
