import type { AITextProvider, TextGenerationOptions, TextGenerationResult } from "./types";

/**
 * Talks to a self-hosted Ollama instance (https://github.com/ollama/ollama).
 * Point OLLAMA_BASE_URL at the VPS once it's live — nothing else changes.
 */
export class OllamaProvider implements AITextProvider {
  readonly name = "ollama";

  constructor(
    private readonly baseUrl: string,
    private readonly defaultModel: string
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
      body: JSON.stringify({ model: this.defaultModel, prompt: text }),
    });

    if (!res.ok) {
      throw new Error(`Ollama embeddings failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { embedding: number[] };
    return data.embedding;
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
