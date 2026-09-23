/**
 * Flesch Reading Ease: 206.835 - 1.015*(words/sentences) - 84.6*(syllables/words)
 * Sentence/syllable counting are heuristics (no NLP library) — accurate
 * enough to flag genuinely hard-to-read pages, not a linguistic parser.
 */
export function fleschReadingEase(text: string): number | null {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < 20) return null; // too little text for a meaningful score

  const sentenceCount = Math.max(1, (text.match(/[.!?]+/g) ?? []).length);
  const syllableCount = words.reduce((sum, word) => sum + countSyllables(word), 0);

  const score =
    206.835 - 1.015 * (words.length / sentenceCount) - 84.6 * (syllableCount / words.length);

  return Math.round(Math.max(0, Math.min(100, score)) * 10) / 10;
}

function countSyllables(word: string): number {
  const normalized = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!normalized) return 1;
  const matches = normalized.match(/[aeiouy]+/g);
  let count = matches ? matches.length : 1;
  if (normalized.endsWith("e") && count > 1) count -= 1;
  return Math.max(1, count);
}

/** Percentage of total words that are (part of) the focus keyword phrase. */
export function computeKeywordDensity(text: string, focusKeyword: string): number {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 0;

  const keywordWords = focusKeyword.toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (keywordWords.length === 0) return 0;

  let matches = 0;
  for (let i = 0; i <= words.length - keywordWords.length; i++) {
    let isMatch = true;
    for (let j = 0; j < keywordWords.length; j++) {
      if (words[i + j] !== keywordWords[j]) {
        isMatch = false;
        break;
      }
    }
    if (isMatch) matches += 1;
  }

  return Math.round((matches / words.length) * 10000) / 100;
}

export interface EeatChecklist {
  https: boolean;
  hasExternalCitations: boolean;
  sufficientWordCount: boolean;
  hasStructuredHeadings: boolean;
}

export function buildEeatChecklist(input: {
  url: string;
  externalLinkCount: number;
  wordCount: number;
  h1Count: number;
}): EeatChecklist {
  return {
    https: input.url.startsWith("https://"),
    hasExternalCitations: input.externalLinkCount > 0,
    sufficientWordCount: input.wordCount >= 300,
    hasStructuredHeadings: input.h1Count === 1,
  };
}

export function computeContentScore(params: {
  readabilityScore: number | null;
  eeat: EeatChecklist;
  wordCount: number;
}): number {
  let score = 0;
  let maxScore = 0;

  maxScore += 40;
  if (params.readabilityScore !== null) {
    score += Math.min(40, (params.readabilityScore / 100) * 40);
  }

  maxScore += 40;
  const eeatPassed = Object.values(params.eeat).filter(Boolean).length;
  score += (eeatPassed / 4) * 40;

  maxScore += 20;
  score += Math.min(20, (params.wordCount / 800) * 20);

  return Math.round((score / maxScore) * 100);
}
