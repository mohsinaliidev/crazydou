"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  FileText,
  ImageIcon,
  Loader2,
  Mic,
  Paperclip,
  Plus,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { chatApi } from "@/features/chat/api/client";
import { useConversations, useDeleteConversation } from "@/features/chat/api/hooks";
import { MarkdownMessage } from "@/features/chat/components/markdown-message";
import type { MessageAttachment } from "@/features/chat/api/client";

interface LocalMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
}

interface PendingAttachment {
  kind: "image" | "file";
  name: string;
  previewUrl?: string;
  base64?: string;
  mimeType?: string;
  text?: string;
}

const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
const TEXT_FILE_TYPES = [".txt", ".md", ".csv", ".json", ".log"];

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
  const [pendingKind, setPendingKind] = useState<"text" | "image" | null>(null);
  const [loadingConversation, setLoadingConversation] = useState(Boolean(initialConversationId));
  const [attachment, setAttachment] = useState<PendingAttachment | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const skipNextFetchRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioElRef = useRef<HTMLAudioElement | null>(null);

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

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [input]);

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

  function clearAttachment() {
    if (attachment?.previewUrl) URL.revokeObjectURL(attachment.previewUrl);
    setAttachment(null);
  }

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_ATTACHMENT_BYTES) {
      alert("That file is too large — keep attachments under 8MB.");
      return;
    }

    if (file.type.startsWith("image/")) {
      const dataUrl = await readAsDataUrl(file);
      const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
      if (!match) return;
      setAttachment({
        kind: "image",
        name: file.name,
        previewUrl: URL.createObjectURL(file),
        mimeType: match[1],
        base64: match[2],
      });
    } else if (TEXT_FILE_TYPES.some((ext) => file.name.toLowerCase().endsWith(ext))) {
      const text = await file.text();
      setAttachment({ kind: "file", name: file.name, text });
    } else {
      alert("Only images and plain-text files (.txt, .md, .csv, .json, .log) are supported right now.");
    }
  }

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType });
        setIsTranscribing(true);
        try {
          const text = await chatApi.transcribe(blob);
          if (text.trim()) {
            setInput((prev) => (prev ? `${prev} ${text.trim()}` : text.trim()));
          }
        } catch {
          alert("Couldn't transcribe that recording — try again.");
        } finally {
          setIsTranscribing(false);
        }
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
    } catch {
      alert("Microphone access is needed for voice input.");
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  }

  async function handleSpeak(message: LocalMessage) {
    if (speakingId === message.id) {
      audioElRef.current?.pause();
      setSpeakingId(null);
      return;
    }
    audioElRef.current?.pause();
    setSpeakingId(message.id);
    try {
      const url = await chatApi.speak(message.content);
      if (!url) {
        setSpeakingId(null);
        return;
      }
      const audio = new Audio(url);
      audioElRef.current = audio;
      audio.onended = () => setSpeakingId(null);
      audio.onerror = () => setSpeakingId(null);
      await audio.play();
    } catch {
      setSpeakingId(null);
    }
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  async function sendMessage() {
    const content = input.trim();
    if ((!content && !attachment) || isStreaming) return;
    setInput("");

    const currentAttachment = attachment;
    clearAttachment();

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

    const displayContent = currentAttachment
      ? currentAttachment.kind === "image"
        ? `![attachment](${currentAttachment.previewUrl})${content ? `\n\n${content}` : ""}`
        : `📎 **${currentAttachment.name}**${content ? `\n\n${content}` : ""}`
      : content;

    const userMessage: LocalMessage = { id: `local-${Date.now()}`, role: "USER", content: displayContent };
    const assistantMessage: LocalMessage = { id: `local-${Date.now()}-a`, role: "ASSISTANT", content: "" };
    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setIsStreaming(true);
    setPendingKind(currentAttachment?.kind === "image" ? "image" : "text");

    const attachmentPayload: MessageAttachment | undefined = currentAttachment
      ? currentAttachment.kind === "image"
        ? { image: { base64: currentAttachment.base64!, mimeType: currentAttachment.mimeType! } }
        : { file: { name: currentAttachment.name, text: currentAttachment.text! } }
      : undefined;

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await chatApi.sendMessage(
        conversationId,
        content,
        (chunk) => {
          setMessages((prev) => {
            const next = [...prev];
            const last = next[next.length - 1];
            next[next.length - 1] = { ...last, content: last.content + chunk };
            return next;
          });
        },
        { attachment: attachmentPayload, signal: controller.signal }
      );
    } catch (error) {
      if ((error as { name?: string }).name !== "AbortError") {
        console.error(error);
      }
    } finally {
      setIsStreaming(false);
      setPendingKind(null);
      abortRef.current = null;
      if (currentAttachment?.previewUrl) URL.revokeObjectURL(currentAttachment.previewUrl);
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
      <aside className="flex w-64 shrink-0 flex-col gap-2 border-r border-border bg-surface-raised p-3">
        <div className="flex items-center gap-2 px-1 pb-2">
          <Sparkles className="size-4 text-accent-purple" />
          <span className="text-sm font-semibold">Crazy Dou Chat</span>
        </div>

        <button
          onClick={startNewChat}
          className="flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm transition-colors hover:bg-surface-hover"
        >
          <Plus className="size-4" /> New chat
        </button>

        <div className="mt-2 flex-1 space-y-0.5 overflow-y-auto">
          {conversations.map((c) => (
            <div
              key={c.id}
              onClick={() => openConversation(c.id)}
              className={`group flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm transition-colors hover:bg-surface-hover ${
                c.id === activeId ? "bg-accent-purple/10 text-foreground" : "text-foreground/80"
              }`}
            >
              <span className="truncate">{c.title ?? "New conversation"}</span>
              <button
                onClick={(e) => handleDelete(c.id, e)}
                className="shrink-0 opacity-0 group-hover:opacity-100"
                aria-label="Delete conversation"
              >
                <Trash2 className="size-3.5 text-muted-foreground hover:text-danger" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
          <span className="truncate text-muted-foreground">{userName}</span>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="shrink-0 text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex flex-1 flex-col">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-6">
          <div className="mx-auto flex max-w-3xl flex-col gap-6">
            {loadingConversation ? (
              <div className="flex justify-center py-20">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            ) : messages.length === 0 ? (
              <p className="mt-20 text-center text-muted-foreground">
                Ask anything — powered by your self-hosted Ollama model. Attach an image or a text
                file, or use the mic, for more accurate answers.
              </p>
            ) : (
              messages.map((m, i) => {
                const isLastAssistant = m.role === "ASSISTANT" && i === messages.length - 1;
                return (
                  <div key={m.id} className={`flex ${m.role === "USER" ? "justify-end" : "justify-start"}`}>
                    <div className="group/message flex max-w-[85%] flex-col gap-1">
                      <div
                        className={`rounded-2xl px-4 py-2.5 ${
                          m.role === "USER"
                            ? "bg-accent-purple text-white"
                            : "bg-surface-hover text-foreground"
                        }`}
                      >
                        {m.role === "USER" ? (
                          <MarkdownMessage content={m.content} invert />
                        ) : m.content ? (
                          <MarkdownMessage content={m.content} />
                        ) : (
                          <TypingIndicator kind={isLastAssistant ? pendingKind : null} />
                        )}
                      </div>
                      {m.role === "ASSISTANT" && m.content && (
                        <button
                          onClick={() => handleSpeak(m)}
                          className="flex w-fit items-center gap-1 self-start px-1 text-xs text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover/message:opacity-100"
                          aria-label="Read aloud"
                        >
                          {speakingId === m.id ? (
                            <Loader2 className="size-3 animate-spin" />
                          ) : (
                            <Volume2 className="size-3" />
                          )}
                          {speakingId === m.id ? "Playing…" : "Listen"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="border-t border-border p-4">
          <div className="mx-auto max-w-3xl">
            {attachment && (
              <div className="mb-2 flex w-fit items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-xs">
                {attachment.kind === "image" ? (
                  <ImageIcon className="size-3.5 text-accent-purple" />
                ) : (
                  <FileText className="size-3.5 text-accent-purple" />
                )}
                <span className="max-w-40 truncate">{attachment.name}</span>
                <button onClick={clearAttachment} aria-label="Remove attachment">
                  <X className="size-3.5 text-muted-foreground hover:text-foreground" />
                </button>
              </div>
            )}
            <div className="flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.txt,.md,.csv,.json,.log"
                className="hidden"
                onChange={handleFileSelect}
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isStreaming}
                className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40"
                aria-label="Attach a file or image"
              >
                <Paperclip className="size-4" />
              </button>
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message Crazy Dou…"
                rows={1}
                className="flex-1 resize-none rounded-xl border border-border bg-transparent px-4 py-3 outline-none transition-colors focus:border-accent-purple/60"
              />
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isTranscribing}
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors disabled:opacity-40 ${
                  isRecording
                    ? "border-danger bg-danger/10 text-danger"
                    : "border-border text-muted-foreground hover:bg-surface-hover hover:text-foreground"
                }`}
                aria-label={isRecording ? "Stop recording" : "Record a voice message"}
              >
                {isTranscribing ? <Loader2 className="size-4 animate-spin" /> : <Mic className="size-4" />}
              </button>
              {isStreaming ? (
                <button
                  onClick={handleStop}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-background"
                  aria-label="Stop generating"
                >
                  <Square className="size-3.5 fill-current" />
                </button>
              ) : (
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() && !attachment}
                  className="rounded-xl bg-accent-purple px-4 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  Send
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function TypingIndicator({ kind }: { kind: "text" | "image" | null }) {
  if (kind === "image") {
    return (
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin" /> Analyzing image…
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1 py-0.5">
      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground" />
    </span>
  );
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
