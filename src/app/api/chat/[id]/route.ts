import { z } from "zod";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { removePrivateObject } from "@/lib/storage/minio";
import { toAttachmentDto } from "@/lib/chat/attachments";

const patchSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  pinned: z.boolean().optional(),
});

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const conversation = await prisma.conversation.findFirst({
      where: { id, userId },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          include: { attachments: { orderBy: { createdAt: "asc" } } },
        },
      },
    });
    if (!conversation) throw new NotFoundError("Conversation not found");

    return NextResponse.json({
      conversation: {
        ...conversation,
        messages: conversation.messages.map((m) => ({ ...m, attachments: m.attachments.map(toAttachmentDto) })),
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;
    const data = patchSchema.parse(await request.json());

    const result = await prisma.conversation.updateMany({ where: { id, userId }, data });
    if (result.count === 0) throw new NotFoundError("Conversation not found");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const attachments = await prisma.chatAttachment.findMany({
      where: { userId, message: { conversationId: id } },
      select: { storageKey: true },
    });
    const result = await prisma.conversation.deleteMany({ where: { id, userId } });
    if (result.count === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    // The rows cascade away; the stored bytes wouldn't, so remove them explicitly.
    await Promise.all(attachments.map((a) => removePrivateObject(a.storageKey)));

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleRouteError(error);
  }
}
