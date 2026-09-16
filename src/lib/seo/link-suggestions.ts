export interface LinkTarget {
  url: string;
  anchorCandidates: string[]; // e.g. a keyword cluster's terms
}

export interface LinkSuggestion {
  targetUrl: string;
  matchedPhrase: string;
  occurrenceIndex: number;
}

/**
 * Plain substring matching, not NLP — scans a page's body text for phrases
 * that match another page's assigned keywords, and suggests linking the
 * first unlinked occurrence. Good enough to surface real opportunities;
 * doesn't understand synonyms or context the way the spec's "matches
 * keywords in body text" ideally implies.
 */
export function suggestInternalLinks(
  page: { url: string; bodyText: string; existingLinkTargets: Set<string> },
  targets: LinkTarget[],
  opts: { maxSuggestionsPerPage?: number } = {}
): LinkSuggestion[] {
  const maxSuggestions = opts.maxSuggestionsPerPage ?? 5;
  const lowerBody = page.bodyText.toLowerCase();
  const suggestions: LinkSuggestion[] = [];

  for (const target of targets) {
    if (target.url === page.url || page.existingLinkTargets.has(target.url)) continue;

    for (const phrase of target.anchorCandidates) {
      const lowerPhrase = phrase.toLowerCase().trim();
      if (lowerPhrase.length < 4) continue; // avoid matching on very short/common words

      const index = lowerBody.indexOf(lowerPhrase);
      if (index !== -1) {
        suggestions.push({ targetUrl: target.url, matchedPhrase: phrase, occurrenceIndex: index });
        break; // one suggestion per target page is enough
      }
    }

    if (suggestions.length >= maxSuggestions) break;
  }

  return suggestions;
}
