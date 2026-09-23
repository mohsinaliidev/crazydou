import { MockProvider } from "./mock-provider";
import { OllamaProvider } from "./ollama-provider";
import { StableDiffusionProvider } from "./stable-diffusion-provider";
import { TTSProvider } from "./tts-provider";
import type { AIImageProvider, AITextProvider, AIVoiceProvider } from "./types";

const mock = new MockProvider();

let textProvider: AITextProvider | undefined;
let imageProvider: AIImageProvider | undefined;
let voiceProvider: AIVoiceProvider | undefined;

export function getAITextProvider(): AITextProvider {
  if (!textProvider) {
    textProvider =
      process.env.AI_TEXT_PROVIDER === "ollama"
        ? new OllamaProvider(
            process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
            process.env.OLLAMA_TEXT_MODEL ?? "llama3.1"
          )
        : mock;
  }
  return textProvider;
}

export function getAIImageProvider(): AIImageProvider {
  if (!imageProvider) {
    imageProvider =
      process.env.AI_IMAGE_PROVIDER === "stable-diffusion"
        ? new StableDiffusionProvider(
            process.env.STABLE_DIFFUSION_BASE_URL ?? "http://localhost:7860"
          )
        : mock;
  }
  return imageProvider;
}

export function getAIVoiceProvider(): AIVoiceProvider {
  if (!voiceProvider) {
    voiceProvider =
      process.env.AI_VOICE_PROVIDER === "tts"
        ? new TTSProvider(process.env.TTS_BASE_URL ?? "http://localhost:5002")
        : mock;
  }
  return voiceProvider;
}

export type { AITextProvider, AIImageProvider, AIVoiceProvider };
