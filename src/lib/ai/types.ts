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
  role: "system" | "user" | "assistant";
  content: string;
  /** Base64 images for multimodal turns (vision-capable models only). */
  images?: string[];
}

export interface ChatStreamOptions {
  /** Overrides the provider's default text model (e.g. the vision model for image turns). */
  model?: string;
  /** Aborting this cancels the upstream generation — Stop must free the CPU, not just hide the output. */
  signal?: AbortSignal;
  /** Backend generation options (Ollama: num_predict, num_ctx, temperature...). */
  options?: Record<string, number>;
}

export interface AITextProvider {
  readonly name: string;
  generateText(prompt: string, opts?: TextGenerationOptions): Promise<TextGenerationResult>;
  embed(text: string): Promise<number[]>;
  /** Yields response text incrementally, for a live-typing chat UI. */
  chatStream(messages: ChatMessageInput[], opts?: ChatStreamOptions): AsyncIterable<string>;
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
