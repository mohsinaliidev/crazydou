import { z } from "zod";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { NDJSON_HEADERS, streamReply } from "@/lib/chat/generate";

const bodySchema = z.object({
  mode: z.enum(["fast", "balanced", "thorough"]).default("balanced"),
  voice: z.boolean().default(false),
});

/** Drops the last assistant reply (if any) and generates a fresh one for the last user message. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id: conversationId } = await params;
    const { mode, voice } = bodySchema.parse(await request.json().catch(() => ({})));

    const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId } });
    if (!conversation) throw new NotFoundError("Conversation not found");

    const last = await prisma.chatMessage.findFirst({ where: { conversationId }, orderBy: { createdAt: "desc" } });
    if (last?.role === "ASSISTANT") await prisma.chatMessage.delete({ where: { id: last.id } });

    const lastUser = await prisma.chatMessage.findFirst({
      where: { conversationId },
      orderBy: { createdAt: "desc" },
    });
    if (!lastUser || lastUser.role !== "USER") {
      return NextResponse.json({ error: "Nothing to regenerate." }, { status: 409 });
    }

    const stream = streamReply({
      conversationId,
      userId,
      userMessageId: lastUser.id,
      mode,
      voice,
      requestSignal: request.signal,
    });
    return new Response(stream, { headers: NDJSON_HEADERS });
  } catch (error) {
    return handleRouteError(error);
  }
}
