import type { AIVisionProvider } from "./types";

/**
 * Real computer vision via a multimodal Ollama model (llava, etc.) — not
 * a filename/context guess. Verified against a live Ollama instance:
 * correctly described a real test photo (including noticing it was a
 * two-part composite image), ~15s per call on CPU.
 */
export class OllamaVisionProvider implements AIVisionProvider {
  readonly name = "ollama-vision";

  constructor(
    private readonly baseUrl: string,
    private readonly model: string
  ) {}

  async describeImage(imageBase64: string, _mimeType: string, prompt?: string): Promise<string> {
    const res = await fetch(`${this.baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: this.model,
        prompt: prompt ?? "Describe this image in one concise sentence, focused on its content, not its style.",
        images: [imageBase64],
        stream: false,
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama vision failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { response: string };
    return data.response.trim();
  }
}
