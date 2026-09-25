import { MockProvider } from "./mock-provider";
import { OllamaProvider } from "./ollama-provider";
import { OllamaVisionProvider } from "./ollama-vision-provider";
import { StableDiffusionProvider } from "./stable-diffusion-provider";
import { TTSProvider } from "./tts-provider";
import { WhisperProvider } from "./stt-provider";
import type {
  AIImageProvider,
  AISpeechToTextProvider,
  AITextProvider,
  AIVisionProvider,
  AIVoiceProvider,
} from "./types";

const mock = new MockProvider();

let textProvider: AITextProvider | undefined;
let imageProvider: AIImageProvider | undefined;
let voiceProvider: AIVoiceProvider | undefined;
let visionProvider: AIVisionProvider | undefined;
let sttProvider: AISpeechToTextProvider | undefined;

export function getAITextProvider(): AITextProvider {
  if (!textProvider) {
    textProvider =
      process.env.AI_TEXT_PROVIDER === "ollama"
        ? new OllamaProvider(
            process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
            process.env.OLLAMA_TEXT_MODEL ?? "llama3.1",
            process.env.OLLAMA_EMBED_MODEL ?? "nomic-embed-text"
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

export function getAIVisionProvider(): AIVisionProvider {
  if (!visionProvider) {
    visionProvider =
      process.env.AI_VISION_PROVIDER === "ollama"
        ? new OllamaVisionProvider(
            process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",
            process.env.OLLAMA_VISION_MODEL ?? "llava"
          )
        : mock;
  }
  return visionProvider;
}

export function getAISpeechToTextProvider(): AISpeechToTextProvider {
  if (!sttProvider) {
    sttProvider =
      process.env.AI_STT_PROVIDER === "whisper"
        ? new WhisperProvider(process.env.STT_BASE_URL ?? "http://localhost:5004")
        : mock;
  }
  return sttProvider;
}

export type { AITextProvider, AIImageProvider, AIVoiceProvider, AIVisionProvider, AISpeechToTextProvider };
