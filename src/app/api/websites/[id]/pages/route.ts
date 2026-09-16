import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const pages = await prisma.pageSEO.findMany({
      where: { websiteId },
      include: { images: true },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ pages });
  } catch (error) {
    return handleRouteError(error);
  }
}
