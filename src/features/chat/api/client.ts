/**
 * Real fetch calls against this app's own /api/chat/* route handlers.
 * Deliberately not part of CrazydouApiAdapter — the chat module is its
 * own standalone product surface, not a mocked capability of the
 * workflow/agent system, and it has real conversation history (Postgres),
 * not an in-memory mock array.
 */

export interface ConversationSummary {
  id: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  role: "USER" | "ASSISTANT";
  content: string;
  createdAt: string;
}

export interface Conversation extends ConversationSummary {
  messages: ChatMessage[];
}

export interface MessageAttachment {
  image?: { base64: string; mimeType: string };
  file?: { name: string; text: string };
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const chatApi = {
  listConversations: () =>
    request<{ conversations: ConversationSummary[] }>("/api/chat").then((r) => r.conversations),

  createConversation: () =>
    request<{ conversation: ConversationSummary }>("/api/chat", { method: "POST" }).then(
      (r) => r.conversation
    ),

  getConversation: (id: string) =>
    request<{ conversation: Conversation }>(`/api/chat/${id}`).then((r) => r.conversation),

  deleteConversation: (id: string) => request<void>(`/api/chat/${id}`, { method: "DELETE" }),

  /** Streams the assistant's reply as raw text chunks via the callback. */
  async sendMessage(
    conversationId: string,
    content: string,
    onChunk: (chunk: string) => void,
    opts?: { attachment?: MessageAttachment; signal?: AbortSignal }
  ): Promise<void> {
    const res = await fetch(`/api/chat/${conversationId}/messages`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content,
        image: opts?.attachment?.image,
        file: opts?.attachment?.file,
      }),
      signal: opts?.signal,
    });

    if (!res.ok || !res.body) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? `Request failed: ${res.status}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      onChunk(decoder.decode(value, { stream: true }));
    }
  },

  /** Real TTS via the self-hosted voice provider — returns a playable object URL, or null if unavailable. */
  async speak(text: string): Promise<string | null> {
    const res = await fetch("/api/chat/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (res.status === 204 || !res.ok) return null;
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  },

  /** Real STT via the self-hosted Whisper provider. */
  async transcribe(audio: Blob): Promise<string> {
    const form = new FormData();
    form.append("audio", audio, "recording.webm");
    const res = await fetch("/api/chat/transcribe", { method: "POST", body: form });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error ?? `Request failed: ${res.status}`);
    }
    const data = (await res.json()) as { text: string };
    return data.text;
  },
};
