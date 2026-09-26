import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { getPrivateObjectBuffer, removePrivateObject } from "@/lib/storage/minio";

/** Streams the file to its owner — the only way to read a chat upload. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const attachment = await prisma.chatAttachment.findFirst({ where: { id, userId } });
    if (!attachment) throw new NotFoundError("File not found");

    // Only raster images render inline. Anything else (an uploaded .html or
    // .svg, say) is forced to download and sandboxed — serving user files
    // inline from our own origin would otherwise be stored XSS.
    const inline = attachment.kind === "IMAGE";
    const bytes = await getPrivateObjectBuffer(attachment.storageKey);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": inline ? attachment.mimeType : "application/octet-stream",
        "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(attachment.name)}`,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}

/** Removes a not-yet-sent upload (the ✕ on a composer chip). Sent files stay — they're part of history. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const attachment = await prisma.chatAttachment.findFirst({ where: { id, userId, messageId: null } });
    if (!attachment) return new NextResponse(null, { status: 204 });

    await removePrivateObject(attachment.storageKey);
    await prisma.chatAttachment.delete({ where: { id } });
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleRouteError(error);
  }
}
