import type {
  AITextProvider,
  ChatMessageInput,
  ChatStreamOptions,
  TextGenerationOptions,
  TextGenerationResult,
} from "./types";

// Ollama unloads a model from memory after this long idle (default: 5m),
// and reloading a model on CPU is a real, felt delay (tens of seconds) —
// keeping it resident makes the chat UI feel responsive after the first
// message. Raise further if RAM allows more than one model resident.
const KEEP_ALIVE = "30m";

/**
 * Talks to a self-hosted Ollama instance (https://github.com/ollama/ollama).
 * Point OLLAMA_BASE_URL at the VPS once it's live — nothing else changes.
 */
export class OllamaProvider implements AITextProvider {
  readonly name = "ollama";

  constructor(
    private readonly baseUrl: string,
    private readonly defaultModel: string,
    // Discovered live: this Ollama version's chat models (llama3.2) reject
    // /api/embeddings with "This server does not support embeddings" —
    // only a purpose-built embedding model works. Confirmed against the
    // real instance: nomic-embed-text works, llama3.2 does not.
    private readonly embedModel: string = "nomic-embed-text"
  ) {}

  async generateText(
    prompt: string,
    opts?: TextGenerationOptions
  ): Promise<TextGenerationResult> {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts?.model ?? this.defaultModel,
        prompt: buildPrompt(prompt, opts?.purpose),
        stream: false,
        keep_alive: KEEP_ALIVE,
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama generate failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { response: string };
    return { text: data.response.trim() };
  }

  async embed(text: string): Promise<number[]> {
    const res = await fetch(`${this.baseUrl}/api/embeddings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ model: this.embedModel, prompt: text }),
    });

    if (!res.ok) {
      throw new Error(`Ollama embeddings failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { embedding: number[] };
    return data.embedding;
  }

  async *chatStream(messages: ChatMessageInput[], opts?: ChatStreamOptions): AsyncIterable<string> {
    const res = await fetch(`${this.baseUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: opts?.model ?? this.defaultModel,
        messages,
        stream: true,
        keep_alive: KEEP_ALIVE,
        ...(opts?.options ? { options: opts.options } : {}),
      }),
      signal: opts?.signal,
    });

    if (!res.ok || !res.body) {
      throw new Error(`Ollama chat failed: ${res.status} ${await res.text()}`);
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? ""; // last line may be incomplete — keep for next read

      for (const line of lines) {
        if (!line.trim()) continue;
        const chunk = JSON.parse(line) as { message?: { content: string }; done: boolean };
        if (chunk.message?.content) {
          yield chunk.message.content;
        }
      }
    }
  }
}

function buildPrompt(prompt: string, purpose?: TextGenerationOptions["purpose"]): string {
  switch (purpose) {
    case "caption":
      return `Write a short, engaging social media caption for: ${prompt}`;
    case "strategy":
      return `Outline a social media content strategy for: ${prompt}`;
    case "alt-text":
      return `Write concise, descriptive alt text (max 125 characters) for: ${prompt}`;
    case "seo":
      return `Write SEO-optimized copy for: ${prompt}`;
    default:
      return prompt;
  }
}
