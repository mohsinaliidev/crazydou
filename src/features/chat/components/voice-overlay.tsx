"use client";

import { Loader2, Mic, MicOff, X } from "lucide-react";
import type { VoiceState } from "@/features/chat/voice/use-voice-conversation";

const STATUS: Record<VoiceState, string> = {
  off: "",
  starting: "Starting microphone…",
  listening: "Listening",
  hearing: "Listening…",
  transcribing: "Got it…",
  thinking: "Thinking…",
  speaking: "Speaking — talk to interrupt",
};

export function VoiceOverlay({
  state,
  muted,
  level,
  userText,
  assistantText,
  error,
  onToggleMute,
  onEnd,
  onInterrupt,
}: {
  state: VoiceState;
  muted: boolean;
  level: number;
  userText: string;
  assistantText: string;
  error: string | null;
  onToggleMute: () => void;
  onEnd: () => void;
  onInterrupt: () => void;
}) {
  const busy = state === "thinking" || state === "transcribing" || state === "starting";
  const speaking = state === "speaking";
  // The orb swells with whichever side is talking; a floor keeps it alive when quiet.
  const scale = 1 + Math.min(0.55, level * 0.9);

  const glow = speaking ? "from-white/90 via-accent-cyan/70 to-accent-blue/60" : "from-accent-blue via-accent-indigo to-accent-purple";

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-background/95 px-6 pt-16 pb-10 backdrop-blur-xl"
      role="dialog"
      aria-label="Voice conversation"
      data-testid="voice-overlay"
      data-state={state}
    >
      <div className="flex min-h-24 w-full max-w-xl flex-col items-center gap-2 text-center">
        {userText && (
          <p className="line-clamp-2 text-sm text-muted-foreground" data-testid="voice-user-text">
            {userText}
          </p>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
      </div>

      <button
        type="button"
        onClick={speaking || busy ? onInterrupt : undefined}
        aria-label={speaking ? "Interrupt" : "Voice activity"}
        className="relative flex size-64 items-center justify-center rounded-full outline-none"
      >
        <span
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${glow} opacity-30 blur-3xl transition-all duration-300`}
          style={{ transform: `scale(${scale * 1.15})` }}
        />
        <span
          className={`relative size-44 rounded-full bg-gradient-to-br ${glow} shadow-2xl transition-[transform,background] duration-150 ${
            busy ? "animate-pulse" : ""
          }`}
          style={{ transform: `scale(${scale})` }}
        />
        {busy && <Loader2 className="absolute size-7 animate-spin text-white/90" />}
      </button>

      <div className="flex w-full max-w-xl flex-col items-center gap-6">
        <div className="flex min-h-16 flex-col items-center gap-1 text-center">
          <p className="text-sm font-medium" data-testid="voice-status">
            {muted ? "Muted" : STATUS[state]}
          </p>
          {assistantText && (
            <p className="line-clamp-3 max-w-md text-sm text-muted-foreground" data-testid="voice-assistant-text">
              {assistantText}
            </p>
          )}
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Unmute microphone" : "Mute microphone"}
            className={`flex size-14 items-center justify-center rounded-full border transition-colors ${
              muted ? "border-danger bg-danger/15 text-danger" : "border-border bg-surface-raised hover:bg-surface-hover"
            }`}
          >
            {muted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          </button>
          <button
            type="button"
            onClick={onEnd}
            aria-label="End voice conversation"
            data-testid="voice-end"
            className="flex size-14 items-center justify-center rounded-full bg-danger text-danger-foreground transition-transform hover:scale-105"
          >
            <X className="size-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
