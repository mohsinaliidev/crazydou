"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Loader2, Pencil, RefreshCw, TriangleAlert, Volume2, VolumeX } from "lucide-react";
import type { Attachment } from "@/features/chat/api/client";
import { AttachmentCard } from "./attachment-card";
import { MarkdownMessage } from "./markdown-message";

export interface UiMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  attachments: Attachment[];
  /** The reply failed before producing anything. */
  failed?: boolean;
}

function IconAction({
  label,
  onClick,
  children,
  active = false,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex size-7 items-center justify-center rounded-md transition-colors hover:bg-surface-hover hover:text-foreground ${
        active ? "text-foreground" : "text-muted-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function CopyAction({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <IconAction
      label={copied ? "Copied" : "Copy"}
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
    >
      {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
    </IconAction>
  );
}

export function TypingDots() {
  return (
    <span className="flex h-6 items-center gap-1" role="status" aria-label="Thinking" data-testid="typing-indicator">
      <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
      <span className="size-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
      <span className="size-2 animate-bounce rounded-full bg-muted-foreground" />
    </span>
  );
}

export function MessageItem({
  message,
  isLast,
  isStreaming,
  isLastUser,
  speakingState,
  onSpeak,
  onRegenerate,
  onEditSubmit,
}: {
  message: UiMessage;
  isLast: boolean;
  isStreaming: boolean;
  isLastUser: boolean;
  speakingState: "idle" | "loading" | "playing";
  onSpeak: () => void;
  onRegenerate: () => void;
  onEditSubmit: (text: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message.content);
  const editRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (editing) editRef.current?.focus();
  }, [editing]);

  if (message.role === "USER") {
    return (
      <div className="group/message flex flex-col items-end gap-1.5" data-testid="message-user">
        {message.attachments.length > 0 && (
          <div className="flex max-w-[85%] flex-wrap justify-end gap-2">
            {message.attachments.map((a) => (
              <AttachmentCard key={a.id} attachment={a} />
            ))}
          </div>
        )}

        {editing ? (
          <div className="w-full max-w-[85%] rounded-3xl border border-border bg-surface-hover p-3">
            <textarea
              ref={editRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={Math.min(8, Math.max(2, draft.split("\n").length))}
              className="w-full resize-none bg-transparent px-2 py-1 text-[15px] outline-none"
            />
            <div className="mt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setDraft(message.content);
                }}
                className="rounded-full border border-border px-4 py-1.5 text-sm hover:bg-surface-raised"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!draft.trim()}
                onClick={() => {
                  setEditing(false);
                  onEditSubmit(draft.trim());
                }}
                className="rounded-full bg-foreground px-4 py-1.5 text-sm font-medium text-background disabled:opacity-40"
              >
                Send
              </button>
            </div>
          </div>
        ) : (
          message.content && (
            <div className="max-w-[85%] rounded-3xl bg-surface-hover px-5 py-2.5 text-[15px] leading-7 whitespace-pre-wrap break-words">
              {message.content}
            </div>
          )
        )}

        {!editing && (
          <div className="flex opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100">
            {message.content && <CopyAction text={message.content} />}
            {isLastUser && !isStreaming && message.content && (
              <IconAction label="Edit message" onClick={() => setEditing(true)}>
                <Pencil className="size-4" />
              </IconAction>
            )}
          </div>
        )}
      </div>
    );
  }

  const waiting = !message.content && !message.failed;
  return (
    <div className="group/message flex flex-col gap-1" data-testid="message-assistant">
      {waiting ? (
        <TypingDots />
      ) : message.failed && !message.content ? (
        <div className="flex items-center gap-2 text-sm text-danger">
          <TriangleAlert className="size-4" /> The model didn&apos;t respond.
          <button type="button" onClick={onRegenerate} className="underline underline-offset-2 hover:text-foreground">
            Try again
          </button>
        </div>
      ) : (
        <MarkdownMessage content={message.content} />
      )}

      {message.content && !(isLast && isStreaming) && (
        <div className={`-ml-1.5 flex ${isLast ? "" : "opacity-0 transition-opacity group-hover/message:opacity-100 focus-within:opacity-100"}`}>
          <CopyAction text={message.content} />
          <IconAction label={speakingState === "playing" ? "Stop listening" : "Listen"} onClick={onSpeak} active={speakingState !== "idle"}>
            {speakingState === "loading" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : speakingState === "playing" ? (
              <VolumeX className="size-4" />
            ) : (
              <Volume2 className="size-4" />
            )}
          </IconAction>
          {isLast && (
            <IconAction label="Regenerate" onClick={onRegenerate}>
              <RefreshCw className="size-4" />
            </IconAction>
          )}
        </div>
      )}
    </div>
  );
}
