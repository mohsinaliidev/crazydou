"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, AudioLines, Check, ChevronDown, Loader2, Mic, Paperclip, Plus, Square } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { chatApi, type Attachment, type ChatMode } from "@/features/chat/api/client";
import { AttachmentCard } from "./attachment-card";

export interface PendingUpload {
  localId: string;
  file: File;
  status: "uploading" | "ready" | "error";
  attachment?: Attachment;
  error?: string;
  previewUrl?: string;
}

const MODES: { value: ChatMode; label: string; hint: string }[] = [
  { value: "fast", label: "Fast", hint: "Short, quick answers" },
  { value: "balanced", label: "Balanced", hint: "Best for most questions" },
  { value: "thorough", label: "Thorough", hint: "Longer, more detailed replies" },
];

export const FILE_ACCEPT = "image/png,image/jpeg,image/webp,image/gif,.pdf,.docx,.txt,.md,.csv,.json,.log,.xml,.html,.yml,.yaml,.py,.js,.ts,.tsx,.sql";

export function Composer({
  value,
  onChange,
  onSend,
  onStop,
  isStreaming,
  uploads,
  onFiles,
  onRemoveUpload,
  mode,
  onModeChange,
  onStartVoice,
  autoFocusKey,
}: {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  onStop: () => void;
  isStreaming: boolean;
  uploads: PendingUpload[];
  onFiles: (files: File[]) => void;
  onRemoveUpload: (localId: string) => void;
  mode: ChatMode;
  onModeChange: (mode: ChatMode) => void;
  onStartVoice: () => void;
  /** Changing this re-focuses the textarea (new chat, conversation switch). */
  autoFocusKey: string;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [dictationError, setDictationError] = useState<string | null>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [value]);

  useEffect(() => {
    textareaRef.current?.focus();
  }, [autoFocusKey]);

  const uploading = uploads.some((u) => u.status === "uploading");
  const readyCount = uploads.filter((u) => u.status === "ready").length;
  const canSend = !uploading && (value.trim().length > 0 || readyCount > 0);

  async function toggleDictation() {
    if (recording) {
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }
    setDictationError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setTranscribing(true);
        try {
          const text = (await chatApi.transcribe(new Blob(chunksRef.current, { type: recorder.mimeType }))).trim();
          if (text) onChange(value ? `${value} ${text}` : text);
        } catch {
          setDictationError("Couldn't transcribe that recording.");
        } finally {
          setTranscribing(false);
          textareaRef.current?.focus();
        }
      };
      recorder.start();
      recorderRef.current = recorder;
      setRecording(true);
    } catch {
      setDictationError("Microphone access is blocked.");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend && !isStreaming) onSend();
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    const files = Array.from(e.clipboardData.files);
    if (files.length > 0) {
      e.preventDefault();
      onFiles(files);
    }
  }

  const activeMode = MODES.find((m) => m.value === mode)!;

  return (
    <div className="w-full">
      <div
        className="rounded-[28px] border border-border bg-surface-raised px-3 py-2.5 shadow-lg shadow-black/20 transition-colors focus-within:border-border-strong"
        data-testid="composer"
      >
        {uploads.length > 0 && (
          <div className="flex flex-wrap gap-2 px-1 pt-1 pb-2.5" data-testid="pending-uploads">
            {uploads.map((u) => (
              <AttachmentCard
                key={u.localId}
                compact
                uploading={u.status === "uploading"}
                error={u.status === "error" ? u.error : undefined}
                onRemove={() => onRemoveUpload(u.localId)}
                attachment={{
                  name: u.file.name,
                  mimeType: u.file.type,
                  size: u.file.size,
                  kind: u.file.type.startsWith("image/") ? "IMAGE" : "DOCUMENT",
                  url: u.previewUrl ?? u.attachment?.url,
                }}
              />
            ))}
          </div>
        )}

        <div className="flex items-end gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={FILE_ACCEPT}
            className="hidden"
            data-testid="file-input"
            onChange={(e) => {
              onFiles(Array.from(e.target.files ?? []));
              e.target.value = "";
            }}
          />

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Add files and more"
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
            >
              <Plus className="size-5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-64">
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()} className="gap-2.5 py-2">
                <Paperclip className="size-4" /> Add photos &amp; files
              </DropdownMenuItem>
              <div className="px-2 py-1.5 text-xs text-muted-foreground">Images, PDF, Word and text files up to 15MB</div>
            </DropdownMenuContent>
          </DropdownMenu>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder={recording ? "Listening… tap the mic when you're done" : "Ask Crazy Dou"}
            rows={1}
            aria-label="Message"
            data-testid="composer-input"
            className="max-h-[220px] min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-6 outline-none placeholder:text-muted-foreground"
          />

          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Response speed"
              data-testid="mode-trigger"
              className="hidden h-9 shrink-0 items-center gap-1 rounded-full px-2.5 text-sm text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground sm:flex"
            >
              {activeMode.label} <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="end" className="w-64">
              {MODES.map((m) => (
                <DropdownMenuItem key={m.value} onClick={() => onModeChange(m.value)} className="justify-between gap-3 py-2">
                  <span>
                    <span className="block text-sm">{m.label}</span>
                    <span className="block text-xs text-muted-foreground">{m.hint}</span>
                  </span>
                  {m.value === mode && <Check className="size-4" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <button
            type="button"
            onClick={toggleDictation}
            disabled={transcribing}
            aria-label={recording ? "Stop dictation" : "Dictate"}
            data-testid="dictate"
            className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-colors ${
              recording ? "animate-pulse bg-danger/15 text-danger" : "text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            }`}
          >
            {transcribing ? <Loader2 className="size-[18px] animate-spin" /> : <Mic className="size-[18px]" />}
          </button>

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              data-testid="stop"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
            >
              <Square className="size-3.5 fill-current" />
            </button>
          ) : canSend || uploading ? (
            <button
              type="button"
              onClick={onSend}
              disabled={!canSend}
              aria-label="Send message"
              data-testid="send"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-opacity disabled:opacity-40"
            >
              <ArrowUp className="size-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartVoice}
              aria-label="Start voice conversation"
              data-testid="voice-mode"
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent-blue text-white transition-transform hover:scale-105"
            >
              <AudioLines className="size-5" />
            </button>
          )}
        </div>
      </div>
      {dictationError && <p className="mt-2 text-center text-xs text-danger">{dictationError}</p>}
    </div>
  );
}
