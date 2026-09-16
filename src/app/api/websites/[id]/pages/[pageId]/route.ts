import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";

const updateSchema = z.object({ focusKeyword: z.string().min(1).nullable() });

async function loadOwnedPage(userId: string, websiteId: string, pageId: string) {
  await assertWebsiteOwnership(userId, websiteId);
  const page = await prisma.pageSEO.findFirst({ where: { id: pageId, websiteId } });
  if (!page) throw new NotFoundError("Page not found");
  return page;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const page = await prisma.pageSEO.findFirst({
      where: { id: pageId, websiteId },
      include: { images: true, schemas: true },
    });
    if (!page) throw new NotFoundError("Page not found");

    return NextResponse.json({ page });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId } = await params;
    await loadOwnedPage(userId, websiteId, pageId);

    const body = updateSchema.parse(await request.json());

    const page = await prisma.pageSEO.update({
      where: { id: pageId },
      data: { focusKeyword: body.focusKeyword },
    });

    return NextResponse.json({
      page,
      note: "Keyword density recalculates on the next audit run of this website.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
