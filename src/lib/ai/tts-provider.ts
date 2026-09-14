import type { AIVoiceProvider, VoiceGenerationOptions, VoiceGenerationResult } from "./types";

/**
 * Talks to a self-hosted Piper or Coqui TTS server on the VPS. Returns raw
 * audio bytes as a data URL; callers upload it to MinIO for a stable URL.
 */
export class TTSProvider implements AIVoiceProvider {
  readonly name = "tts";

  constructor(private readonly baseUrl: string) {}

  async generateVoice(
    text: string,
    opts?: VoiceGenerationOptions
  ): Promise<VoiceGenerationResult> {
    const res = await fetch(`${this.baseUrl}/api/tts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, voice: opts?.voice }),
    });

    if (!res.ok) {
      throw new Error(`TTS generate failed: ${res.status} ${await res.text()}`);
    }

    const buffer = Buffer.from(await res.arrayBuffer());
    return { url: `data:audio/wav;base64,${buffer.toString("base64")}` };
  }
}
