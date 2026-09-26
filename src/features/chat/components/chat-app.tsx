"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowDown, Code2, FileSearch, Megaphone, PanelLeft, SquarePen, UploadCloud } from "lucide-react";
import {
  chatApi,
  type Attachment,
  type ChatMessage,
  type ChatMode,
  type StreamHandlers,
} from "@/features/chat/api/client";
import { chatKeys, useConversations, useDeleteConversation, useUpdateConversation } from "@/features/chat/api/hooks";
import { SentenceSplitter } from "@/features/chat/voice/sentence-splitter";
import { SpeechPlayer } from "@/features/chat/voice/speech-player";
import { useVoiceConversation, type VoiceTurnRunner } from "@/features/chat/voice/use-voice-conversation";
import { Composer, type PendingUpload } from "./composer";
import { LibraryDialog } from "./library-dialog";
import { MessageItem, type UiMessage } from "./message-item";
import { PersonalizationDialog } from "./personalization-dialog";
import { Sidebar } from "./sidebar";
import { VoiceOverlay } from "./voice-overlay";

const MAX_FILE_BYTES = 15 * 1024 * 1024;
const MAX_FILES = 6;
const MODE_STORAGE_KEY = "crazydou.chat.mode";

const SUGGESTIONS = [
  { icon: Megaphone, text: "Write three launch captions for a new self-hosted SEO tool" },
  { icon: FileSearch, text: "Explain how Core Web Vitals affect search rankings, with examples" },
  { icon: Code2, text: "Write a Python script that checks a list of URLs for broken links" },
];

const toUi = (m: ChatMessage): UiMessage => ({ id: m.id, role: m.role, content: m.content, attachments: m.attachments });
const conversationIdFromPath = () => window.location.pathname.match(/^\/chat\/([^/]+)/)?.[1] ?? null;
const localId = () => `local-${Math.random().toString(36).slice(2)}`;

export function ChatApp({
  userName,
  userEmail,
  initialConversationId,
}: {
  userName: string;
  userEmail: string;
  initialConversationId: string | null;
}) {
  const queryClient = useQueryClient();
  const { data: conversations = [] } = useConversations();
  const updateConversation = useUpdateConversation();
  const deleteConversation = useDeleteConversation();

  const [activeId, setActiveId] = useState<string | null>(initialConversationId);
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [loadingConversation, setLoadingConversation] = useState(Boolean(initialConversationId));
  const [input, setInput] = useState("");
  const [uploads, setUploads] = useState<PendingUpload[]>([]);
  const [mode, setMode] = useState<ChatMode>("balanced");
  const [streaming, setStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [personalizationOpen, setPersonalizationOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showJump, setShowJump] = useState(false);
  const [listen, setListen] = useState<{ id: string | null; state: "idle" | "loading" | "playing" }>({ id: null, state: "idle" });
  const [focusKey, setFocusKey] = useState("new");

  const activeIdRef = useRef(activeId);
  const abortRef = useRef<AbortController | null>(null);
  const activeStreams = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const dragDepth = useRef(0);
  const listenPlayerRef = useRef<SpeechPlayer | null>(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Restore the speed preference and the right sidebar state for the viewport, after hydration.
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const saved = window.localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === "fast" || saved === "balanced" || saved === "thorough") setMode(saved);
    if (window.innerWidth < 1024) setSidebarOpen(false);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const changeMode = (next: ChatMode) => {
    setMode(next);
    window.localStorage.setItem(MODE_STORAGE_KEY, next);
  };

  const fetchConversation = useCallback((id: string) => {
    chatApi
      .getConversation(id)
      .then((conversation) => {
        if (activeIdRef.current !== id) return;
        setMessages(conversation.messages.map(toUi));
        setLoadingConversation(false);
        stickRef.current = true;
      })
      .catch(() => {
        if (activeIdRef.current !== id) return;
        window.history.replaceState(null, "", "/chat");
        setActiveId(null);
        setLoadingConversation(false);
      });
  }, []);

  const loadConversation = useCallback(
    (id: string) => {
      setLoadingConversation(true);
      setMessages([]);
      fetchConversation(id);
    },
    [fetchConversation]
  );

  useEffect(() => {
    if (initialConversationId) fetchConversation(initialConversationId);
    // Only the initial deep link; afterwards navigation is client-side state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Back/forward buttons move between chats without a page reload.
  useEffect(() => {
    const onPop = () => {
      const id = conversationIdFromPath();
      abortRef.current?.abort();
      setActiveId(id);
      activeIdRef.current = id;
      if (id) loadConversation(id);
      else {
        setMessages([]);
        setLoadingConversation(false);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [loadConversation]);

  const openConversation = useCallback(
    (id: string) => {
      if (id === activeIdRef.current) return;
      abortRef.current?.abort();
      setActiveId(id);
      activeIdRef.current = id;
      window.history.pushState(null, "", `/chat/${id}`);
      setInput("");
      setFocusKey(id);
      loadConversation(id);
      if (window.innerWidth < 1024) setSidebarOpen(false);
    },
    [loadConversation]
  );

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    setActiveId(null);
    activeIdRef.current = null;
    setMessages([]);
    setLoadingConversation(false);
    setInput("");
    setUploads([]);
    setFocusKey(`new-${Date.now()}`);
    if (window.location.pathname !== "/chat") window.history.pushState(null, "", "/chat");
    if (window.innerWidth < 1024) setSidebarOpen(false);
  }, []);

  // ---- scrolling ---------------------------------------------------------
  useEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTo({ top: el.scrollHeight });
  }, [messages]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    stickRef.current = atBottom;
    setShowJump(!atBottom);
  };

  // ---- streaming ---------------------------------------------------------
  // A counter, not a boolean: an aborted stream finishing late (voice barge-in)
  // must not switch "busy" off while the interrupting turn is already running.
  const beginStream = useCallback(() => {
    activeStreams.current++;
    setStreaming(true);
  }, []);
  const endStream = useCallback(() => {
    activeStreams.current = Math.max(0, activeStreams.current - 1);
    if (activeStreams.current === 0) setStreaming(false);
  }, []);

  const ensureConversation = useCallback(async (): Promise<string> => {
    if (activeIdRef.current) return activeIdRef.current;
    const created = await chatApi.createConversation();
    setActiveId(created.id);
    activeIdRef.current = created.id;
    window.history.pushState(null, "", `/chat/${created.id}`);
    queryClient.invalidateQueries({ queryKey: chatKeys.conversations });
    return created.id;
  }, [queryClient]);

  /** Runs one reply stream into the last (assistant) message; shared by send, regenerate, edit and voice. */
  const runStream = useCallback(
    async (
      start: (handlers: StreamHandlers, signal: AbortSignal) => Promise<void>,
      extra?: { signal?: AbortSignal; onDelta?: (text: string) => void; userTempId?: string; assistantTempId: string }
    ) => {
      const controller = new AbortController();
      abortRef.current = controller;
      extra?.signal?.addEventListener("abort", () => controller.abort(), { once: true });
      stickRef.current = true;

      let received = false;
      const assistantTempId = extra?.assistantTempId ?? "";
      let assistantId = assistantTempId;

      const patch = (id: string, fn: (m: UiMessage) => UiMessage) =>
        setMessages((prev) => prev.map((m) => (m.id === id ? fn(m) : m)));

      const fail = () => patch(assistantId, (m) => (m.content ? m : { ...m, failed: true }));

      try {
        await start(
          {
            onMeta: (userMessageId) => {
              if (userMessageId && extra?.userTempId) {
                const temp = extra.userTempId;
                setMessages((prev) => prev.map((m) => (m.id === temp ? { ...m, id: userMessageId } : m)));
              }
            },
            onDelta: (text) => {
              received = true;
              patch(assistantId, (m) => ({ ...m, content: m.content + text, failed: false }));
              extra?.onDelta?.(text);
            },
            onDone: (id) => {
              if (id) {
                patch(assistantId, (m) => ({ ...m, id }));
                assistantId = id;
              } else if (!received) fail();
            },
            onTitle: () => queryClient.invalidateQueries({ queryKey: chatKeys.conversations }),
            onError: () => fail(),
          },
          controller.signal
        );
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          fail();
        }
      } finally {
        endStream();
        if (abortRef.current === controller) abortRef.current = null;
        queryClient.invalidateQueries({ queryKey: chatKeys.conversations });
      }
    },
    [queryClient, endStream]
  );

  const submit = useCallback(
    async (params: {
      content: string;
      attachments: Attachment[];
      voice?: boolean;
      signal?: AbortSignal;
      onDelta?: (text: string) => void;
    }) => {
      // Busy from the instant Send is pressed — creating the conversation is a
      // network round trip, and the composer must already show Stop (and not
      // accept a second Send) during it.
      beginStream();
      let conversationId: string;
      try {
        conversationId = await ensureConversation();
      } catch (error) {
        endStream();
        throw error;
      }
      const userTempId = localId();
      const assistantTempId = localId();
      setMessages((prev) => [
        ...prev,
        { id: userTempId, role: "USER", content: params.content, attachments: params.attachments },
        { id: assistantTempId, role: "ASSISTANT", content: "", attachments: [] },
      ]);

      await runStream(
        (handlers, signal) =>
          chatApi.sendMessage(
            conversationId,
            {
              content: params.content,
              attachmentIds: params.attachments.map((a) => a.id),
              mode: modeRef.current,
              voice: params.voice,
            },
            handlers,
            signal
          ),
        { signal: params.signal, onDelta: params.onDelta, userTempId, assistantTempId }
      );
    },
    [ensureConversation, runStream, beginStream, endStream]
  );

  const handleSend = useCallback(async () => {
    const content = input.trim();
    const attachments = uploads.filter((u) => u.status === "ready" && u.attachment).map((u) => u.attachment!);
    if ((!content && attachments.length === 0) || streaming) return;
    setInput("");
    setUploads([]);
    await submit({ content, attachments });
  }, [input, uploads, streaming, submit]);

  const handleStop = () => abortRef.current?.abort();

  const regenerate = useCallback(async () => {
    const conversationId = activeIdRef.current;
    if (!conversationId || streaming) return;
    beginStream();
    const assistantTempId = localId();
    setMessages((prev) => {
      const trimmed = prev[prev.length - 1]?.role === "ASSISTANT" ? prev.slice(0, -1) : prev;
      return [...trimmed, { id: assistantTempId, role: "ASSISTANT", content: "", attachments: [] }];
    });
    await runStream((handlers, signal) => chatApi.regenerate(conversationId, { mode: modeRef.current }, handlers, signal), {
      assistantTempId,
    });
  }, [streaming, runStream, beginStream]);

  const editAndResend = useCallback(
    async (messageId: string, text: string) => {
      const conversationId = activeIdRef.current;
      if (!conversationId || streaming) return;
      beginStream();
      try {
        await chatApi.editMessage(conversationId, messageId, text);
      } catch (error) {
        endStream();
        throw error;
      }
      const assistantTempId = localId();
      setMessages((prev) => {
        const index = prev.findIndex((m) => m.id === messageId);
        if (index === -1) return prev;
        return [
          ...prev.slice(0, index),
          { ...prev[index], content: text },
          { id: assistantTempId, role: "ASSISTANT", content: "", attachments: [] },
        ];
      });
      await runStream((handlers, signal) => chatApi.regenerate(conversationId, { mode: modeRef.current }, handlers, signal), {
        assistantTempId,
      });
    },
    [streaming, runStream, beginStream, endStream]
  );

  // ---- uploads -----------------------------------------------------------
  const addFiles = useCallback(
    (files: File[]) => {
      if (files.length === 0) return;
      const room = MAX_FILES - uploads.length;
      files.slice(0, Math.max(0, room)).forEach((file) => {
        const id = localId();
        const previewUrl = file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined;
        if (file.size > MAX_FILE_BYTES) {
          setUploads((prev) => [...prev, { localId: id, file, status: "error", error: "Larger than 15MB", previewUrl }]);
          return;
        }
        setUploads((prev) => [...prev, { localId: id, file, status: "uploading", previewUrl }]);
        chatApi
          .uploadAttachment(file)
          .then((attachment) =>
            setUploads((prev) => prev.map((u) => (u.localId === id ? { ...u, status: "ready", attachment } : u)))
          )
          .catch((error: Error) =>
            setUploads((prev) => prev.map((u) => (u.localId === id ? { ...u, status: "error", error: error.message } : u)))
          );
      });
      setFocusKey(`files-${Date.now()}`);
    },
    [uploads.length]
  );

  const removeUpload = useCallback((id: string) => {
    setUploads((prev) => {
      const target = prev.find((u) => u.localId === id);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      if (target?.attachment) void chatApi.deleteAttachment(target.attachment.id).catch(() => undefined);
      return prev.filter((u) => u.localId !== id);
    });
  }, []);

  // Drag files anywhere onto the window.
  useEffect(() => {
    const hasFiles = (e: DragEvent) => Array.from(e.dataTransfer?.types ?? []).includes("Files");
    const enter = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepth.current++;
      setDragging(true);
    };
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDragging(false);
    };
    const over = (e: DragEvent) => hasFiles(e) && e.preventDefault();
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      dragDepth.current = 0;
      setDragging(false);
      addFiles(Array.from(e.dataTransfer?.files ?? []));
    };
    window.addEventListener("dragenter", enter);
    window.addEventListener("dragleave", leave);
    window.addEventListener("dragover", over);
    window.addEventListener("drop", drop);
    return () => {
      window.removeEventListener("dragenter", enter);
      window.removeEventListener("dragleave", leave);
      window.removeEventListener("dragover", over);
      window.removeEventListener("drop", drop);
    };
  }, [addFiles]);

  // ---- listen (read a reply aloud) ---------------------------------------
  const toggleListen = useCallback(async (message: UiMessage) => {
    const player = (listenPlayerRef.current ??= new SpeechPlayer());
    if (listen.id === message.id) {
      player.stop();
      setListen({ id: null, state: "idle" });
      return;
    }
    await player.unlock();
    player.stop();
    setListen({ id: message.id, state: "loading" });
    player.onPlaybackChange = (active) => {
      if (active) setListen((l) => (l.id === message.id ? { id: message.id, state: "playing" } : l));
    };
    const splitter = new SentenceSplitter((sentence) => player.enqueue(sentence));
    splitter.push(message.content);
    splitter.flush();
    await player.whenIdle();
    setListen((l) => (l.id === message.id ? { id: null, state: "idle" } : l));
  }, [listen.id]);

  useEffect(() => () => listenPlayerRef.current?.close(), []);

  // ---- voice mode --------------------------------------------------------
  const runVoiceTurn: VoiceTurnRunner = useCallback(
    (text, { signal, onDelta }) => submit({ content: text, attachments: [], voice: true, signal, onDelta }),
    [submit]
  );
  const voice = useVoiceConversation(runVoiceTurn);
  const voiceActive = voice.state !== "off";

  // ---- shortcuts ---------------------------------------------------------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSidebarOpen(true);
        setSearchOpen((v) => !v);
      } else if (meta && e.shiftKey && e.key.toLowerCase() === "o") {
        e.preventDefault();
        newChat();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [newChat]);

  const lastUserIndex = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i--) if (messages[i].role === "USER") return i;
    return -1;
  }, [messages]);

  const isEmpty = messages.length === 0 && !loadingConversation;

  const composer = (
    <Composer
      value={input}
      onChange={setInput}
      onSend={handleSend}
      onStop={handleStop}
      isStreaming={streaming}
      uploads={uploads}
      onFiles={addFiles}
      onRemoveUpload={removeUpload}
      mode={mode}
      onModeChange={changeMode}
      onStartVoice={() => void voice.start()}
      autoFocusKey={focusKey}
    />
  );

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground" data-testid="chat-app">
      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        conversations={conversations}
        activeId={activeId}
        userName={userName}
        userEmail={userEmail}
        searchOpen={searchOpen}
        onSearchOpenChange={setSearchOpen}
        onNewChat={newChat}
        onOpenConversation={openConversation}
        onTogglePin={(c) => updateConversation.mutate({ id: c.id, pinned: !c.pinned })}
        onRename={(id, title) => updateConversation.mutate({ id, title })}
        onDelete={(id) => {
          deleteConversation.mutate(id);
          if (id === activeIdRef.current) newChat();
        }}
        onOpenLibrary={() => setLibraryOpen(true)}
        onOpenPersonalization={() => setPersonalizationOpen(true)}
      />

      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-1 px-3">
          {!sidebarOpen && (
            <>
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
                data-testid="sidebar-open"
                className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-hover hover:text-foreground"
              >
                <PanelLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={newChat}
                aria-label="New chat"
                className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-surface-hover hover:text-foreground"
              >
                <SquarePen className="size-5" />
              </button>
            </>
          )}
        </header>

        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 pb-24" data-testid="empty-state">
            <h1 className="mb-8 text-center text-3xl font-medium tracking-tight">Ready when you are.</h1>
            <div className="w-full max-w-3xl">{composer}</div>
            <ul className="mt-6 w-full max-w-3xl space-y-1">
              {SUGGESTIONS.map((s) => (
                <li key={s.text}>
                  <button
                    type="button"
                    data-testid="suggestion"
                    onClick={() => setInput(s.text)}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-left text-[15px] text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground"
                  >
                    <s.icon className="size-[18px] shrink-0" /> {s.text}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <>
            <div ref={scrollRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-4" data-testid="message-scroll">
              <div className="mx-auto flex max-w-3xl flex-col gap-7 py-6">
                {loadingConversation ? (
                  <div className="space-y-6" aria-label="Loading conversation">
                    <div className="ml-auto h-10 w-2/5 animate-pulse rounded-3xl bg-surface-hover" />
                    <div className="space-y-2">
                      <div className="h-4 w-full animate-pulse rounded bg-surface-hover" />
                      <div className="h-4 w-5/6 animate-pulse rounded bg-surface-hover" />
                    </div>
                  </div>
                ) : (
                  messages.map((m, i) => (
                    <MessageItem
                      key={m.id}
                      message={m}
                      isLast={i === messages.length - 1}
                      isLastUser={i === lastUserIndex}
                      isStreaming={streaming}
                      speakingState={listen.id === m.id ? listen.state : "idle"}
                      onSpeak={() => void toggleListen(m)}
                      onRegenerate={() => void regenerate()}
                      onEditSubmit={(text) => void editAndResend(m.id, text)}
                    />
                  ))
                )}
              </div>
            </div>

            {showJump && (
              <button
                type="button"
                aria-label="Scroll to latest"
                onClick={() => {
                  stickRef.current = true;
                  scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
                }}
                className="absolute bottom-28 left-1/2 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-surface-raised shadow-lg hover:bg-surface-hover"
              >
                <ArrowDown className="size-4" />
              </button>
            )}

            <div className="px-4 pb-4">
              <div className="mx-auto max-w-3xl">{composer}</div>
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Crazy Dou runs on your own server and can make mistakes. Check important information.
              </p>
            </div>
          </>
        )}
      </main>

      {dragging && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-background/80 backdrop-blur-sm"
          data-testid="drop-overlay"
        >
          <UploadCloud className="size-10 text-accent-blue" />
          <p className="text-lg font-medium">Drop files to add them to the chat</p>
          <p className="text-sm text-muted-foreground">Images, PDF, Word and text files</p>
        </div>
      )}

      <LibraryDialog
        open={libraryOpen}
        onOpenChange={setLibraryOpen}
        onOpenConversation={(id) => {
          setLibraryOpen(false);
          openConversation(id);
        }}
      />
      <PersonalizationDialog open={personalizationOpen} onOpenChange={setPersonalizationOpen} />

      {voiceActive && (
        <VoiceOverlay
          state={voice.state}
          muted={voice.muted}
          level={voice.level}
          userText={voice.userText}
          assistantText={voice.assistantText}
          error={voice.error}
          onToggleMute={voice.toggleMute}
          onEnd={voice.stop}
          onInterrupt={voice.interrupt}
        />
      )}
    </div>
  );
}
