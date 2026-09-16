import type { AITextProvider } from "@/lib/ai";

export interface MetaGenerationInput {
  url: string;
  currentTitle: string | null;
  currentDescription: string | null;
  brandName?: string;
}

export interface MetaGenerationResult {
  titleVariants: string[];
  descriptionVariants: string[];
  titleLengthOk: boolean[];
  descriptionLengthOk: boolean[];
}

const TITLE_FRAMINGS = [
  "keyword-first and concise",
  "benefit-led and compelling",
  "question-style that invites a click",
] as const;

const DESCRIPTION_FRAMINGS = [
  'with a "Get a Free Quote" call to action',
  'with a "Book Now" call to action',
  'with a "Learn More" call to action',
] as const;

/**
 * Three independent calls per field (rather than one call parsed into a
 * numbered list) so each variant is simple to generate and test on its
 * own — no brittle parsing of multi-item LLM output required.
 */
export async function generateMetaVariants(
  provider: AITextProvider,
  input: MetaGenerationInput
): Promise<MetaGenerationResult> {
  const brand = input.brandName ? ` | ${input.brandName}` : "";
  const pageSubject = input.currentTitle ?? new URL(input.url).pathname;

  const titleVariants = await Promise.all(
    TITLE_FRAMINGS.map(async (framing) => {
      const result = await provider.generateText(
        `SEO title (${framing}, 50-60 chars) for "${pageSubject}" at ${input.url}.`,
        { purpose: "seo" }
      );
      return truncate(result.text, 60 - brand.length) + brand;
    })
  );

  const descriptionVariants = await Promise.all(
    DESCRIPTION_FRAMINGS.map(async (framing) => {
      const result = await provider.generateText(
        `Page: ${pageSubject}. Current description: ${input.currentDescription ?? "none"}. Write one meta description, 140-160 characters, ${framing}, for ${input.url}.`,
        { purpose: "seo" }
      );
      return truncate(result.text, 160);
    })
  );

  return {
    titleVariants,
    descriptionVariants,
    titleLengthOk: titleVariants.map((t) => t.length >= 30 && t.length <= 60),
    descriptionLengthOk: descriptionVariants.map((d) => d.length >= 120 && d.length <= 160),
  };
}

function truncate(text: string, maxLength: number): string {
  return text.length > maxLength ? `${text.slice(0, maxLength - 1).trim()}…` : text;
}
