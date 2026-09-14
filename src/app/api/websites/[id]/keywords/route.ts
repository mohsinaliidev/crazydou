import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { keywordCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";

async function assertWebsiteOwnership(userId: string, websiteId: string) {
  const website = await prisma.website.findFirst({ where: { id: websiteId, userId } });
  if (!website) {
    throw new NotFoundError("Website not found");
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const keywords = await prisma.keyword.findMany({
      where: { websiteId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ keywords });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const body = keywordCreateSchema.parse(await request.json());

    const keyword = await prisma.keyword.upsert({
      where: { websiteId_term: { websiteId, term: body.term } },
      create: { ...body, websiteId },
      update: { source: body.source },
    });

    return NextResponse.json({ keyword }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
