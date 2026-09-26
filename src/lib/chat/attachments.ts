import type { AttachmentKind } from "@prisma/client";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
/** Extracted text kept per attachment; the prompt builder applies a much smaller per-turn budget. */
const MAX_EXTRACTED_CHARS = 60_000;

const IMAGE_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/gif"]);

const TEXT_EXTENSIONS = new Set([
  "txt", "md", "markdown", "csv", "tsv", "json", "log", "xml", "html", "htm", "yml", "yaml", "toml", "ini",
  "py", "js", "jsx", "ts", "tsx", "css", "scss", "sql", "sh", "java", "c", "h", "cpp", "go", "rs", "rb", "php",
]);

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

/** Returns null for file types we can't actually read — better to refuse than pretend. */
export function classifyUpload(name: string, mimeType: string): AttachmentKind | null {
  if (IMAGE_TYPES.has(mimeType)) return "IMAGE";
  const ext = extensionOf(name);
  if (mimeType === "application/pdf" || ext === "pdf") return "DOCUMENT";
  if (ext === "docx") return "DOCUMENT";
  if (mimeType.startsWith("text/") || mimeType === "application/json" || TEXT_EXTENSIONS.has(ext)) {
    return "DOCUMENT";
  }
  return null;
}

export async function extractDocumentText(buffer: Buffer, name: string, mimeType: string): Promise<string | null> {
  const ext = extensionOf(name);
  let text: string | null = null;

  if (mimeType === "application/pdf" || ext === "pdf") {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const result = await extractText(pdf, { mergePages: true });
    text = result.text;
  } else if (ext === "docx") {
    const mammoth = await import("mammoth");
    text = (await mammoth.extractRawText({ buffer })).value;
  } else {
    text = buffer.toString("utf-8");
  }

  const cleaned = text?.replace(/\u0000/g, "").trim();
  return cleaned ? cleaned.slice(0, MAX_EXTRACTED_CHARS) : null;
}

export interface AttachmentDto {
  id: string;
  kind: AttachmentKind;
  name: string;
  mimeType: string;
  size: number;
  /** Authenticated URL that streams the file (never a public bucket URL). */
  url: string;
}

export function toAttachmentDto(a: {
  id: string;
  kind: AttachmentKind;
  name: string;
  mimeType: string;
  size: number;
}): AttachmentDto {
  return { id: a.id, kind: a.kind, name: a.name, mimeType: a.mimeType, size: a.size, url: `/api/chat/attachments/${a.id}` };
}
