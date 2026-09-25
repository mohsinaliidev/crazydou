export interface TextGenerationOptions {
  purpose?: "caption" | "strategy" | "chat" | "alt-text" | "seo";
  model?: string;
}

export interface TextGenerationResult {
  text: string;
  hashtags?: string[];
}

export interface ImageGenerationOptions {
  model?: string;
  width?: number;
  height?: number;
}

export interface ImageGenerationResult {
  url: string;
}

export interface VoiceGenerationOptions {
  voice?: string;
}

export interface VoiceGenerationResult {
  url: string;
}

export interface ChatMessageInput {
  role: "user" | "assistant";
  content: string;
}

export interface AITextProvider {
  readonly name: string;
  generateText(prompt: string, opts?: TextGenerationOptions): Promise<TextGenerationResult>;
  embed(text: string): Promise<number[]>;
  /** Yields response text incrementally, for a live-typing chat UI. */
  chatStream(messages: ChatMessageInput[]): AsyncIterable<string>;
}

export interface AIImageProvider {
  readonly name: string;
  generateImage(prompt: string, opts?: ImageGenerationOptions): Promise<ImageGenerationResult>;
}

export interface AIVoiceProvider {
  readonly name: string;
  generateVoice(text: string, opts?: VoiceGenerationOptions): Promise<VoiceGenerationResult>;
}

export interface AIVisionProvider {
  readonly name: string;
  /** Real image understanding via a multimodal model — not a filename/context guess. */
  describeImage(imageBase64: string, mimeType: string, prompt?: string): Promise<string>;
}

export interface AISpeechToTextProvider {
  readonly name: string;
  /** Real transcription via a self-hosted Whisper model — not a stub. */
  transcribe(audio: Blob, fileName: string): Promise<string>;
}
