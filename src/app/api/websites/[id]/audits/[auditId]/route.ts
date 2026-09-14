import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; auditId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, auditId } = await params;

    const auditRun = await prisma.auditRun.findFirst({
      where: { id: auditId, websiteId, website: { userId } },
      include: {
        pageCrawls: true,
        issues: true,
        technicalChecks: true,
      },
    });

    if (!auditRun) {
      throw new NotFoundError("Audit run not found");
    }

    return NextResponse.json({ auditRun });
  } catch (error) {
    return handleRouteError(error);
  }
}
