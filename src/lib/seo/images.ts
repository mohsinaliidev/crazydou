import type { AITextProvider } from "@/lib/ai";

const GENERIC_FILENAME_PATTERNS = [
  /^img[-_]?\d*$/i,
  /^dsc[-_]?\d*$/i,
  /^image\d*$/i,
  /^photo\d*$/i,
  /^untitled\d*$/i,
  /^screenshot/i,
];

export function extractFileName(url: string): string {
  const path = new URL(url).pathname;
  return path.split("/").pop() ?? path;
}

export function isGenericFileName(url: string): boolean {
  const name = extractFileName(url).replace(/\.[a-z0-9]+$/i, "");
  return GENERIC_FILENAME_PATTERNS.some((pattern) => pattern.test(name));
}

export function suggestFileName(url: string, keyword: string): string {
  const ext = extractFileName(url).match(/\.[a-z0-9]+$/i)?.[0] ?? ".jpg";
  const slug = keyword
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug}${ext}`;
}

const FETCH_TIMEOUT_MS = 6_000;

export async function checkImageSize(
  url: string
): Promise<{ sizeKb: number | null; format: string | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, { method: "HEAD", signal: controller.signal });
    const contentLength = response.headers.get("content-length");
    const contentType = response.headers.get("content-type");
    return {
      sizeKb: contentLength ? Math.round(Number(contentLength) / 1024) : null,
      format: contentType?.split("/")[1]?.split(";")[0] ?? null,
    };
  } catch {
    return { sizeKb: null, format: null };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Generates alt text from the image's filename and the page's context —
 * NOT from actually looking at the image. True "sees the image" alt text
 * needs a vision-capable model (e.g. llava via Ollama). This is an honest
 * interim: better than nothing, clearly not equivalent to the spec's
 * "AI scans image using computer vision" requirement until a vision
 * model is wired into the AI provider layer.
 */
export async function generateContextualAltText(
  provider: AITextProvider,
  input: { imageUrl: string; pageTitle: string | null; pageUrl: string }
): Promise<string> {
  const fileName = extractFileName(input.imageUrl).replace(/\.[a-z0-9]+$/i, "").replace(/[-_]/g, " ");
  const context = input.pageTitle ?? new URL(input.pageUrl).pathname;

  const result = await provider.generateText(
    `Alt text (max 125 chars, describe content not appearance) for an image named "${fileName}" on the page "${context}".`,
    { purpose: "alt-text" }
  );

  return result.text.slice(0, 125);
}
