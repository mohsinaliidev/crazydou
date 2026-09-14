import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { getSeoCrawlQueue } from "@/lib/queue/queues";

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

    const auditRuns = await prisma.auditRun.findMany({
      where: { websiteId },
      orderBy: { startedAt: "desc" },
    });

    return NextResponse.json({ auditRuns });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const auditRun = await prisma.auditRun.create({
      data: { websiteId, status: "PENDING" },
    });

    await getSeoCrawlQueue().add("crawl", { websiteId, auditRunId: auditRun.id });

    return NextResponse.json({ auditRun }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
