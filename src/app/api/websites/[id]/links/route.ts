import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const type = new URL(request.url).searchParams.get("type");

    const links = await prisma.linkRecord.findMany({
      where: { websiteId, ...(type === "INTERNAL" || type === "EXTERNAL" ? { type } : {}) },
      orderBy: { checkedAt: "desc" },
    });

    return NextResponse.json({ links });
  } catch (error) {
    return handleRouteError(error);
  }
}
