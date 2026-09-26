import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { getSeoCrawlQueue } from "@/lib/queue/queues";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";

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

    // One audit at a time per site: a second click while one is running returns that run.
    const running = await prisma.auditRun.findFirst({
      where: { websiteId, status: { in: ["PENDING", "RUNNING"] }, startedAt: { gt: new Date(Date.now() - 20 * 60_000) } },
    });
    if (running) return NextResponse.json({ auditRun: running, alreadyRunning: true }, { status: 200 });

    const auditRun = await prisma.auditRun.create({
      data: { websiteId, status: "PENDING", trigger: "MANUAL" },
    });

    await getSeoCrawlQueue().add("crawl", { websiteId, auditRunId: auditRun.id, trigger: "MANUAL" }, { removeOnComplete: 50, removeOnFail: 50 });

    return NextResponse.json({ auditRun }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
