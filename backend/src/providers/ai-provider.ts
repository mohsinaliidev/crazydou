export interface GenerationRequestInput {
  prompt: string;
  model?: string;
  userId: string;
  provider?: string;
}

export interface GenerationResult {
  provider: string;
  model: string;
  output: { url?: string; text?: string; metadata?: Record<string, unknown> };
  costCents: number;
}

export interface AiGenerationProvider {
  name: string;
  generate(input: GenerationRequestInput): Promise<GenerationResult>;
}

export class MockGenerationProvider implements AiGenerationProvider {
  name = "custom";

  async generate(input: GenerationRequestInput): Promise<GenerationResult> {
    return {
      provider: input.provider ?? this.name,
      model: input.model ?? "mock-image-video-v1",
      output: {
        text: `Generated draft for: ${input.prompt}`,
        metadata: { mode: "mock-provider", readyForPhase5: true },
      },
      costCents: 0,
    };
  }
}
