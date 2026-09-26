import { z } from "zod";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { NDJSON_HEADERS, streamReply } from "@/lib/chat/generate";

const bodySchema = z
  .object({
    content: z.string().max(8000).default(""),
    attachmentIds: z.array(z.string()).max(6).default([]),
    mode: z.enum(["fast", "balanced", "thorough"]).default("balanced"),
    voice: z.boolean().default(false),
  })
  .refine((d) => d.content.trim().length > 0 || d.attachmentIds.length > 0, "Message cannot be empty");

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id: conversationId } = await params;

    const conversation = await prisma.conversation.findFirst({ where: { id: conversationId, userId } });
    if (!conversation) throw new NotFoundError("Conversation not found");

    const { content, attachmentIds, mode, voice } = bodySchema.parse(await request.json());

    // Only this user's not-yet-sent uploads can be attached.
    const attachments = attachmentIds.length
      ? await prisma.chatAttachment.findMany({ where: { id: { in: attachmentIds }, userId, messageId: null } })
      : [];
    if (attachments.length !== attachmentIds.length) {
      return NextResponse.json({ error: "One of the attached files is no longer available — re-attach it." }, { status: 422 });
    }

    const userMessage = await prisma.$transaction(async (tx) => {
      const message = await tx.chatMessage.create({ data: { conversationId, role: "USER", content: content.trim() } });
      if (attachments.length > 0) {
        await tx.chatAttachment.updateMany({ where: { id: { in: attachmentIds } }, data: { messageId: message.id } });
      }
      return message;
    });

    if (!conversation.title) {
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { title: (content.trim() || attachments[0]?.name || "New chat").slice(0, 60) },
      });
    }

    const stream = streamReply({
      conversationId,
      userId,
      userMessageId: userMessage.id,
      mode,
      voice,
      requestSignal: request.signal,
    });
    return new Response(stream, { headers: NDJSON_HEADERS });
  } catch (error) {
    return handleRouteError(error);
  }
}
