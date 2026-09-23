import type { AIImageProvider, ImageGenerationOptions, ImageGenerationResult } from "./types";

/**
 * Talks to a self-hosted Stable Diffusion API server (AUTOMATIC1111 or
 * ComfyUI's API mode) on the VPS. Returns a base64 image; callers are
 * responsible for uploading it to MinIO and storing the resulting URL.
 */
export class StableDiffusionProvider implements AIImageProvider {
  readonly name = "stable-diffusion";

  constructor(private readonly baseUrl: string) {}

  async generateImage(
    prompt: string,
    opts?: ImageGenerationOptions
  ): Promise<ImageGenerationResult> {
    const res = await fetch(`${this.baseUrl}/sdapi/v1/txt2img`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        width: opts?.width ?? 1024,
        height: opts?.height ?? 1024,
      }),
    });

    if (!res.ok) {
      throw new Error(`Stable Diffusion generate failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { images: string[] };
    const [base64Image] = data.images;
    return { url: `data:image/png;base64,${base64Image}` };
  }
}
