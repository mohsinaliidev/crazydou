import type {
  AIImageProvider,
  AITextProvider,
  AIVoiceProvider,
  ImageGenerationResult,
  TextGenerationOptions,
  TextGenerationResult,
  VoiceGenerationResult,
} from "./types";

/**
 * Stands in for Ollama / Stable Diffusion / TTS before the VPS exists.
 * Every route that touches AI generation works end-to-end against this
 * provider — swapping AI_TEXT_PROVIDER etc. to the real thing later
 * requires no route changes.
 */
export class MockProvider implements AITextProvider, AIImageProvider, AIVoiceProvider {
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
    // Deterministic pseudo-embedding so similarity code can be exercised in dev.
    const vector = new Array(16).fill(0);
    for (let i = 0; i < text.length; i++) {
      vector[i % vector.length] += text.charCodeAt(i);
    }
    const norm = Math.sqrt(vector.reduce((sum, v) => sum + v * v, 0)) || 1;
    return vector.map((v) => v / norm);
  }

  async generateImage(prompt: string): Promise<ImageGenerationResult> {
    return { url: `https://placehold.co/1024x1024?text=${encodeURIComponent(prompt.slice(0, 40))}` };
  }

  async generateVoice(text: string): Promise<VoiceGenerationResult> {
    return { url: `mock://voice/${encodeURIComponent(text.slice(0, 40))}` };
  }
}
