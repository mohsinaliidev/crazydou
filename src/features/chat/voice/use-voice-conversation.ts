"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chatApi } from "../api/client";
import { MicVad } from "./mic-vad";
import { SentenceSplitter } from "./sentence-splitter";
import { SpeechPlayer } from "./speech-player";

export type VoiceState = "off" | "starting" | "listening" | "hearing" | "transcribing" | "thinking" | "speaking";

export interface VoiceTurnRunner {
  (text: string, handlers: { signal: AbortSignal; onDelta: (text: string) => void }): Promise<void>;
}

// Whisper's classic phantom outputs on near-silence — never real user turns.
const PHANTOM_TRANSCRIPT = /^(thank you\.?|thanks( for watching)?[.!]?|you\.?|bye\.?|\.+|okay\.?)$/i;

export function useVoiceConversation(runTurn: VoiceTurnRunner) {
  const [state, setState] = useState<VoiceState>("off");
  const [muted, setMuted] = useState(false);
  const [userText, setUserText] = useState("");
  const [assistantText, setAssistantText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);

  const stateRef = useRef<VoiceState>("off");
  const vadRef = useRef<MicVad | null>(null);
  const playerRef = useRef<SpeechPlayer | null>(null);
  const turnRef = useRef<AbortController | null>(null);
  const chainRef = useRef<Promise<void>>(Promise.resolve());
  const micLevelRef = useRef(0);
  const runTurnRef = useRef(runTurn);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    runTurnRef.current = runTurn;
  }, [runTurn]);

  const update = useCallback((next: VoiceState) => {
    stateRef.current = next;
    setState(next);
    if (vadRef.current) vadRef.current.assistantSpeaking = next === "speaking" || next === "thinking";
  }, []);

  const interrupt = useCallback(() => {
    turnRef.current?.abort();
    turnRef.current = null;
    playerRef.current?.stop();
  }, []);

  const handleUtterance = useCallback(
    async (wav: Blob) => {
      update("transcribing");
      let text = "";
      try {
        text = (await chatApi.transcribe(wav, "utterance.wav")).trim();
      } catch {
        setError("Couldn't transcribe that — try again.");
        update("listening");
        return;
      }
      if (!text || PHANTOM_TRANSCRIPT.test(text)) {
        update("listening");
        return;
      }

      setError(null);
      setUserText(text);
      setAssistantText("");
      update("thinking");

      const controller = new AbortController();
      turnRef.current = controller;
      const player = playerRef.current!;
      const splitter = new SentenceSplitter((sentence) => player.enqueue(sentence));

      try {
        await runTurnRef.current(text, {
          signal: controller.signal,
          onDelta: (delta) => {
            setAssistantText((prev) => prev + delta);
            splitter.push(delta);
          },
        });
        if (!controller.signal.aborted) splitter.flush();
      } catch (e) {
        if (!controller.signal.aborted) {
          console.error(e);
          setError("The assistant couldn't answer just now.");
        }
      }

      if (controller.signal.aborted) return; // barge-in already moved the state on
      await player.whenIdle();
      if (turnRef.current === controller) {
        turnRef.current = null;
        if (stateRef.current !== "off") update("listening");
      }
    },
    [update]
  );

  const start = useCallback(async () => {
    if (stateRef.current !== "off") return;
    setError(null);
    setUserText("");
    setAssistantText("");
    setMuted(false);
    update("starting");

    try {
      const player = new SpeechPlayer();
      await player.unlock();
      player.onPlaybackChange = (active) => {
        if (active && stateRef.current === "thinking") update("speaking");
      };
      playerRef.current = player;

      const vad = new MicVad({
        onLevel: (rms) => {
          micLevelRef.current = rms;
        },
        onSpeechStart: () => {
          // Talking over the assistant (or while it's still thinking) cuts it off, like a person would.
          if (stateRef.current === "speaking" || stateRef.current === "thinking") interrupt();
          update("hearing");
        },
        onSpeechEnd: (wav) => {
          chainRef.current = chainRef.current.then(() => handleUtterance(wav));
        },
      });
      vadRef.current = vad;
      await vad.start();
      update("listening");

      const tick = () => {
        const p = playerRef.current;
        const raw = stateRef.current === "speaking" && p ? p.level() : Math.min(1, micLevelRef.current * 9);
        setLevel((prev) => prev * 0.7 + raw * 0.3);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch (e) {
      console.error(e);
      playerRef.current?.close();
      playerRef.current = null;
      vadRef.current = null;
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Microphone access is blocked — allow it in your browser to use voice."
          : "Couldn't start the microphone."
      );
      update("off");
    }
  }, [handleUtterance, interrupt, update]);

  const stop = useCallback(() => {
    cancelAnimationFrame(rafRef.current);
    interrupt();
    vadRef.current?.stop();
    vadRef.current = null;
    playerRef.current?.close();
    playerRef.current = null;
    chainRef.current = Promise.resolve();
    setLevel(0);
    update("off");
  }, [interrupt, update]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (vadRef.current) vadRef.current.muted = next;
      return next;
    });
  }, []);

  useEffect(() => () => stop(), [stop]);

  return { state, muted, userText, assistantText, error, level, start, stop, toggleMute, interrupt };
}
