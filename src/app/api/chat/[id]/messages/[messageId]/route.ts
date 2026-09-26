import { z } from "zod";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { removePrivateObject } from "@/lib/storage/minio";

const bodySchema = z.object({ content: z.string().trim().min(1).max(8000) });

/** Edit a user message: rewrites it and drops everything after it, so the thread can be regenerated from there. */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; messageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: conversationId, messageId } = await params;
    const { content } = bodySchema.parse(await request.json());

    const message = await prisma.chatMessage.findFirst({
      where: { id: messageId, conversationId, role: "USER", conversation: { userId } },
    });
    if (!message) throw new NotFoundError("Message not found");

    const later = await prisma.chatMessage.findMany({
      where: { conversationId, createdAt: { gt: message.createdAt } },
      select: { id: true, attachments: { select: { storageKey: true } } },
    });
    await Promise.all(later.flatMap((m) => m.attachments.map((a) => removePrivateObject(a.storageKey))));

    await prisma.$transaction([
      prisma.chatMessage.deleteMany({ where: { id: { in: later.map((m) => m.id) } } }),
      prisma.chatMessage.update({ where: { id: messageId }, data: { content } }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
