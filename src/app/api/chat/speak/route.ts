import { z } from "zod";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { getAIVoiceProvider } from "@/lib/ai";

const bodySchema = z.object({ text: z.string().min(1).max(4000) });

/** Strips markdown syntax a screen reader / TTS engine shouldn't read literally. */
function toSpeakableText(markdown: string): string {
  return markdown
    .replace(/```[\s\S]*?```/g, " (code block omitted) ") // fenced code
    .replace(/`([^`]+)`/g, "$1") // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " (image) ") // images
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links -> link text
    .replace(/[*_#>]/g, "") // bold/italic/heading/quote markers
    .replace(/\s+/g, " ")
    .trim();
}

export async function POST(request: Request) {
  try {
    await requireUserId();
    const { text } = bodySchema.parse(await request.json());

    const result = await getAIVoiceProvider().generateVoice(toSpeakableText(text));

    const match = /^data:([^;]+);base64,(.+)$/.exec(result.url);
    if (!match) {
      // Mock provider path — no real audio available.
      return new Response(null, { status: 204 });
    }
    const [, contentType, base64] = match;
    return new Response(Buffer.from(base64, "base64"), {
      headers: { "Content-Type": contentType },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
