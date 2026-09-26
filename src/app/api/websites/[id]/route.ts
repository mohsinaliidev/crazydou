import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { websiteUpdateSchema } from "@/lib/validation/schemas";
import { syncAuditSchedule } from "@/lib/seo/schedule";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const website = await prisma.website.findFirst({
      where: { id, userId },
      include: {
        auditRuns: { orderBy: { startedAt: "desc" }, take: 5 },
        keywordClusters: true,
      },
    });

    if (!website) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ website });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;
    const body = websiteUpdateSchema.parse(await request.json());

    const owned = await prisma.website.findFirst({ where: { id, userId }, select: { id: true } });
    if (!owned) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const website = await prisma.website.update({
      where: { id },
      data: {
        ...(body.maxPages !== undefined && { maxPages: body.maxPages }),
        ...(body.auditFrequency !== undefined && { auditFrequency: body.auditFrequency }),
        ...(body.webhookUrl !== undefined && { webhookUrl: body.webhookUrl || null }),
        ...(body.primaryKeyword !== undefined && { primaryKeyword: body.primaryKeyword || null }),
      },
    });
    if (body.auditFrequency !== undefined) await syncAuditSchedule(id, website.auditFrequency);

    return NextResponse.json({ website });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id } = await params;

    const result = await prisma.website.deleteMany({ where: { id, userId } });
    if (result.count === 0) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    await syncAuditSchedule(id, "OFF").catch(() => undefined);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleRouteError(error);
  }
}
