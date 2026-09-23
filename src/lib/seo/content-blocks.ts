import type { AITextProvider } from "@/lib/ai";

/**
 * Substitutes for the spec's "People Also Ask content blocks": real PAA
 * data isn't scrapeable without a browser (see keywords.ts), but the
 * question-style keywords already produced by autocomplete expansion
 * (who/what/how/why/where/when + seed) are a legitimate proxy for what
 * people actually search — this drafts short answers for those.
 */
export async function generateFaqBlock(
  provider: AITextProvider,
  input: { pageTopic: string; questions: string[] }
): Promise<{ question: string; answer: string }[]> {
  const results = await Promise.all(
    input.questions.map(async (question) => {
      const result = await provider.generateText(
        `Answer in 2-3 sentences, for a page about "${input.pageTopic}": ${question}`,
        { purpose: "seo" }
      );
      return { question, answer: result.text };
    })
  );
  return results;
}

export function isQuestionKeyword(term: string): boolean {
  return /^(who|what|how|why|where|when)\b/i.test(term.trim());
}
