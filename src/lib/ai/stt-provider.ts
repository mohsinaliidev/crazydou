import type { AISpeechToTextProvider } from "./types";

/**
 * Talks to a self-hosted faster-whisper server (services/stt) — real
 * speech-to-text, not a browser Web Speech API shim (which would send
 * audio to Google's servers and isn't available in every browser).
 */
export class WhisperProvider implements AISpeechToTextProvider {
  readonly name = "whisper";

  constructor(private readonly baseUrl: string) {}

  async transcribe(audio: Blob, fileName: string): Promise<string> {
    const form = new FormData();
    form.append("audio", audio, fileName);

    const res = await fetch(`${this.baseUrl}/api/stt`, { method: "POST", body: form });
    if (!res.ok) {
      throw new Error(`Whisper transcribe failed: ${res.status} ${await res.text()}`);
    }

    const data = (await res.json()) as { text: string };
    return data.text;
  }
}
