import type {
  AIImageProvider,
  AISpeechToTextProvider,
  AITextProvider,
  AIVisionProvider,
  AIVoiceProvider,
  ChatMessageInput,
  ImageGenerationResult,
  TextGenerationOptions,
  TextGenerationResult,
  VoiceGenerationResult,
} from "./types";

/**
 * Stands in for Ollama / Stable Diffusion / TTS / Whisper before the VPS
 * exists. Every route that touches AI generation works end-to-end against
 * this provider — swapping AI_TEXT_PROVIDER etc. to the real thing later
 * requires no route changes.
 */
export class MockProvider
  implements AITextProvider, AIImageProvider, AIVoiceProvider, AIVisionProvider, AISpeechToTextProvider
{
  readonly name = "mock";

  async generateText(
    prompt: string,
    opts?: TextGenerationOptions
  ): Promise<TextGenerationResult> {
    const purpose = opts?.purpose ?? "caption";
    return {
      text: `[mock ${purpose}] ${prompt.slice(0, 160)}`,
      hashtags: ["#crazydou", "#automation"],
    };
  }

  async embed(text: string): Promise<number[]> {
    // Feature-hashed bag-of-words: no semantic understanding (won't know
    // "lawyer" and "attorney" are related), but unlike a character-level
    // histogram it actually separates texts with different vocabulary,
    // which is what keyword-clustering code needs to be testable before
    // Ollama provides real embeddings.
    const dimensions = 64;
    const vector = new Array(dimensions).fill(0);
    const words = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
    for (const word of words) {
      vector[hashString(word) % dimensions] += 1;
    }
    const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0)) || 1;
    return vector.map((v) => v / norm);
  }

  async *chatStream(messages: ChatMessageInput[]): AsyncIterable<string> {
    const lastUserMessage = [...messages].reverse().find((m) => m.role === "user");
    const words = `[mock reply] You said: "${lastUserMessage?.content ?? ""}" — real answers arrive once Ollama is the active provider.`.split(
      " "
    );
    for (const word of words) {
      yield `${word} `;
    }
  }

  async generateImage(prompt: string): Promise<ImageGenerationResult> {
    return { url: `https://placehold.co/1024x1024?text=${encodeURIComponent(prompt.slice(0, 40))}` };
  }

  async generateVoice(text: string): Promise<VoiceGenerationResult> {
    return { url: `mock://voice/${encodeURIComponent(text.slice(0, 40))}` };
  }

  async describeImage(): Promise<string> {
    return "[mock vision] A description would appear here once a vision model (e.g. llava) is the active provider.";
  }

  async transcribe(): Promise<string> {
    return "[mock transcription] Real text would appear here once Whisper is the active provider.";
  }
}

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}
