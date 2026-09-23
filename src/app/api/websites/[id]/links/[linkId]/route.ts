import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";

const updateSchema = z.object({ toxic: z.boolean() });

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; linkId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, linkId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const existing = await prisma.linkRecord.findFirst({ where: { id: linkId, websiteId } });
    if (!existing) throw new NotFoundError("Link not found");

    const { toxic } = updateSchema.parse(await request.json());
    const link = await prisma.linkRecord.update({ where: { id: linkId }, data: { toxic } });

    return NextResponse.json({ link });
  } catch (error) {
    return handleRouteError(error);
  }
}
