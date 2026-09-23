export function cosineSimilarity(a: number[], b: number[]): number {
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export interface KeywordToCluster {
  id: string;
  term: string;
}

export interface KeywordCluster {
  primaryKeywordId: string;
  keywordIds: string[];
}

/**
 * Greedy single-pass clustering: each keyword joins the first existing
 * cluster whose centroid it's similar enough to, else starts a new one.
 * This is the spec's "NLP / Semantic Clustering (secondary)" method — the
 * "recommended" SERP-overlap method needs scraped Google results pages,
 * which (see keywords.ts) don't work reliably without a real browser, so
 * it's deferred. Cluster quality is bounded by the embedding model: the
 * mock provider's embeddings are a crude placeholder, so clusters will be
 * rough until Ollama is live — the algorithm itself is real and unchanged
 * either way.
 */
export async function clusterKeywords(
  keywords: KeywordToCluster[],
  embed: (text: string) => Promise<number[]>,
  opts: { similarityThreshold?: number } = {}
): Promise<KeywordCluster[]> {
  const threshold = opts.similarityThreshold ?? 0.9;

  const embeddings = new Map<string, number[]>();
  for (const kw of keywords) {
    embeddings.set(kw.id, await embed(kw.term));
  }

  const clusters: { keywordIds: string[]; centroid: number[] }[] = [];

  for (const kw of keywords) {
    const vector = embeddings.get(kw.id)!;
    let bestCluster: (typeof clusters)[number] | null = null;
    let bestSimilarity = threshold;

    for (const cluster of clusters) {
      const similarity = cosineSimilarity(vector, cluster.centroid);
      if (similarity >= bestSimilarity) {
        bestSimilarity = similarity;
        bestCluster = cluster;
      }
    }

    if (bestCluster) {
      bestCluster.keywordIds.push(kw.id);
      bestCluster.centroid = averageVectors(
        bestCluster.keywordIds.map((id) => embeddings.get(id)!)
      );
    } else {
      clusters.push({ keywordIds: [kw.id], centroid: vector });
    }
  }

  return clusters.map((cluster) => ({
    primaryKeywordId: pickPrimaryKeyword(cluster.keywordIds, keywords),
    keywordIds: cluster.keywordIds,
  }));
}

function averageVectors(vectors: number[][]): number[] {
  const length = vectors[0]?.length ?? 0;
  const sum = new Array(length).fill(0);
  for (const vector of vectors) {
    for (let i = 0; i < length; i++) sum[i] += vector[i];
  }
  return sum.map((v) => v / vectors.length);
}

// Without real search-volume data, the shortest term is used as a proxy
// for "broadest" — replace with a volume-sorted pick once a keyword data
// provider (see the blueprint's Integrations section) supplies real numbers.
function pickPrimaryKeyword(keywordIds: string[], keywords: KeywordToCluster[]): string {
  const byId = new Map(keywords.map((k) => [k.id, k]));
  return keywordIds.reduce((shortest, id) => {
    const current = byId.get(id)!;
    const shortestKw = byId.get(shortest)!;
    return current.term.length < shortestKw.term.length ? id : shortest;
  }, keywordIds[0]);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
