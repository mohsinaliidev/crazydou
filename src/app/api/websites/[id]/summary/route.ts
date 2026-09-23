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

    const latestAudit = await prisma.auditRun.findFirst({
      where: { websiteId },
      orderBy: { startedAt: "desc" },
      include: { issues: true },
    });

    const issuesBySeverity = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const issue of latestAudit?.issues ?? []) {
      issuesBySeverity[issue.severity] += 1;
    }

    const [keywordCount, clusterCount, pageCount] = await Promise.all([
      prisma.keyword.count({ where: { websiteId } }),
      prisma.keywordCluster.count({ where: { websiteId } }),
      prisma.pageSEO.count({ where: { websiteId } }),
    ]);

    return NextResponse.json({
      summary: {
        latestAuditStatus: latestAudit?.status ?? null,
        healthScore: latestAudit?.healthScore ?? null,
        lastAuditedAt: latestAudit?.completedAt ?? null,
        issuesBySeverity,
        keywordCount,
        clusterCount,
        pageCount,
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
