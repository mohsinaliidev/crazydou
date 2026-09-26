import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { putPrivateObject, removePrivateObject } from "@/lib/storage/minio";
import {
  classifyUpload,
  extractDocumentText,
  MAX_UPLOAD_BYTES,
  toAttachmentDto,
} from "@/lib/chat/attachments";

const STALE_PENDING_MS = 24 * 60 * 60 * 1000;

/** Upload a file; it stays "pending" until it's sent with a message. */
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();

    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "A file is required." }, { status: 422 });
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: "That file is too large — the limit is 15MB." }, { status: 413 });
    }

    const kind = classifyUpload(file.name, file.type);
    if (!kind) {
      return NextResponse.json(
        { error: "Unsupported file type. Attach an image (PNG/JPG/WebP/GIF), a PDF, a Word .docx, or a text/code file." },
        { status: 415 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    let extractedText: string | null = null;
    if (kind === "DOCUMENT") {
      try {
        extractedText = await extractDocumentText(buffer, file.name, file.type);
      } catch {
        return NextResponse.json({ error: "Couldn't read that document — it may be corrupted or protected." }, { status: 422 });
      }
      if (!extractedText) {
        return NextResponse.json(
          { error: "No readable text found in that file (a scanned PDF, for example, is just pictures of text)." },
          { status: 422 }
        );
      }
    }

    const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-80);
    const storageKey = `chat/${userId}/${randomUUID()}-${safeName}`;
    await putPrivateObject(storageKey, buffer, file.type || "application/octet-stream");

    const attachment = await prisma.chatAttachment.create({
      data: {
        userId,
        kind,
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        storageKey,
        extractedText,
      },
    });

    // Uploads that were never sent (tab closed mid-compose) shouldn't pile up forever.
    const stale = await prisma.chatAttachment.findMany({
      where: { userId, messageId: null, createdAt: { lt: new Date(Date.now() - STALE_PENDING_MS) } },
      select: { id: true, storageKey: true },
    });
    if (stale.length > 0) {
      await Promise.all(stale.map((s) => removePrivateObject(s.storageKey)));
      await prisma.chatAttachment.deleteMany({ where: { id: { in: stale.map((s) => s.id) } } });
    }

    return NextResponse.json({ attachment: toAttachmentDto(attachment) }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** The Library: every file the user has sent in any conversation, newest first. */
export async function GET() {
  try {
    const userId = await requireUserId();
    const rows = await prisma.chatAttachment.findMany({
      where: { userId, messageId: { not: null } },
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { message: { select: { conversationId: true, conversation: { select: { title: true } } } } },
    });

    return NextResponse.json({
      attachments: rows.map((row) => ({
        ...toAttachmentDto(row),
        createdAt: row.createdAt,
        conversationId: row.message?.conversationId ?? null,
        conversationTitle: row.message?.conversation.title ?? null,
      })),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
