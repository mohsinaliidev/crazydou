import type { AITextProvider, AIVisionProvider } from "@/lib/ai";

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
 * Real computer-vision alt text: fetches the actual image and describes
 * what's in it via a multimodal model (llava, etc.) — verified against a
 * live Ollama instance, correctly described a real test photo. Falls
 * back to the filename/context guess only if the image can't be fetched
 * or the vision call fails (e.g. vision provider not configured), so a
 * single bad image doesn't break the whole batch.
 */
export async function generateVisionAltText(
  visionProvider: AIVisionProvider,
  textProvider: AITextProvider,
  input: { imageUrl: string; pageTitle: string | null; pageUrl: string }
): Promise<string> {
  try {
    const { base64, mimeType } = await fetchImageAsBase64(input.imageUrl);
    const description = await visionProvider.describeImage(
      base64,
      mimeType,
      "Describe this image in one concise sentence suitable as alt text (max 125 characters), focused on content, not style."
    );
    return description.slice(0, 125);
  } catch {
    return generateContextualAltText(textProvider, input);
  }
}

async function fetchImageAsBase64(url: string): Promise<{ base64: string; mimeType: string }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Image fetch failed: ${res.status}`);
    const mimeType = res.headers.get("content-type")?.split(";")[0] ?? "image/jpeg";
    const buffer = Buffer.from(await res.arrayBuffer());
    return { base64: buffer.toString("base64"), mimeType };
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Filename/context guess — the fallback when vision isn't available or
 * fails, not the primary path anymore. Kept honest: this is NOT looking
 * at the image.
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
