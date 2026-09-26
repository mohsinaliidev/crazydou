/**
 * Real fetch calls against this app's own /api/chat/* route handlers — the
 * chat module is its own standalone product surface with real Postgres-backed
 * history, not a mock.
 */
import type { ChatMode, ChatStreamEvent } from "@/lib/chat/events";

export type { ChatMode };

export interface ConversationSummary {
  id: string;
  title: string | null;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  kind: "IMAGE" | "DOCUMENT";
  name: string;
  mimeType: string;
  size: number;
  /** Authenticated URL — only the owner can fetch it. */
  url: string;
}

export interface ChatMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
  attachments: Attachment[];
}

export interface Conversation extends ConversationSummary {
  messages: ChatMessage[];
}

export interface LibraryItem extends Attachment {
  createdAt: string;
  conversationId: string | null;
  conversationTitle: string | null;
}

export interface StreamHandlers {
  onMeta?: (userMessageId: string | null) => void;
  onDelta?: (text: string) => void;
  onDone?: (assistantMessageId: string | null) => void;
  onTitle?: (title: string) => void;
  onError?: (message: string) => void;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: init?.body && !(init.body instanceof FormData) ? { "Content-Type": "application/json", ...init?.headers } : init?.headers,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

/** Reads an NDJSON reply stream, dispatching each event as it arrives. */
async function consumeStream(res: Response, handlers: StreamHandlers): Promise<void> {
  if (!res.ok || !res.body) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  const dispatch = (raw: string) => {
    if (!raw.trim()) return;
    const event = JSON.parse(raw) as ChatStreamEvent;
    switch (event.t) {
      case "meta":
        handlers.onMeta?.(event.userMessageId);
        break;
      case "delta":
        handlers.onDelta?.(event.v);
        break;
      case "done":
        handlers.onDone?.(event.assistantMessageId);
        break;
      case "title":
        handlers.onTitle?.(event.v);
        break;
      case "error":
        handlers.onError?.(event.v);
        break;
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    lines.forEach(dispatch);
  }
  dispatch(buffer);
}

export const chatApi = {
  listConversations: (q?: string) =>
    request<{ conversations: ConversationSummary[] }>(`/api/chat${q ? `?q=${encodeURIComponent(q)}` : ""}`).then(
      (r) => r.conversations
    ),

  createConversation: () =>
    request<{ conversation: ConversationSummary }>("/api/chat", { method: "POST" }).then((r) => r.conversation),

  getConversation: (id: string) =>
    request<{ conversation: Conversation }>(`/api/chat/${id}`).then((r) => r.conversation),

  updateConversation: (id: string, patch: { title?: string; pinned?: boolean }) =>
    request<{ ok: true }>(`/api/chat/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),

  deleteConversation: (id: string) => request<void>(`/api/chat/${id}`, { method: "DELETE" }),

  async sendMessage(
    conversationId: string,
    input: { content: string; attachmentIds: string[]; mode: ChatMode; voice?: boolean },
    handlers: StreamHandlers,
    signal?: AbortSignal
  ): Promise<void> {
    const res = await fetch(`/api/chat/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal,
    });
    await consumeStream(res, handlers);
  },

  async regenerate(
    conversationId: string,
    input: { mode: ChatMode; voice?: boolean },
    handlers: StreamHandlers,
    signal?: AbortSignal
  ): Promise<void> {
    const res = await fetch(`/api/chat/${conversationId}/regenerate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
      signal,
    });
    await consumeStream(res, handlers);
  },

  editMessage: (conversationId: string, messageId: string, content: string) =>
    request<{ ok: true }>(`/api/chat/${conversationId}/messages/${messageId}`, {
      method: "PATCH",
      body: JSON.stringify({ content }),
    }),

  uploadAttachment(file: File): Promise<Attachment> {
    const form = new FormData();
    form.append("file", file);
    return request<{ attachment: Attachment }>("/api/chat/attachments", { method: "POST", body: form }).then(
      (r) => r.attachment
    );
  },

  deleteAttachment: (id: string) => request<void>(`/api/chat/attachments/${id}`, { method: "DELETE" }),

  listLibrary: () => request<{ attachments: LibraryItem[] }>("/api/chat/attachments").then((r) => r.attachments),

  getPreferences: () => request<{ customInstructions: string }>("/api/chat/preferences"),
  setPreferences: (customInstructions: string) =>
    request<{ ok: true }>("/api/chat/preferences", { method: "PUT", body: JSON.stringify({ customInstructions }) }),

  /** Real TTS (self-hosted Piper) — raw WAV bytes, or null when no voice engine is configured. */
  async speakBytes(text: string, signal?: AbortSignal): Promise<ArrayBuffer | null> {
    const res = await fetch("/api/chat/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal,
    });
    if (res.status === 204 || !res.ok) return null;
    return res.arrayBuffer();
  },

  /** Real STT (self-hosted Whisper). */
  async transcribe(audio: Blob, fileName = "recording.webm"): Promise<string> {
    const form = new FormData();
    form.append("audio", audio, fileName);
    const data = await request<{ text: string }>("/api/chat/transcribe", { method: "POST", body: form });
    return data.text;
  },
};
