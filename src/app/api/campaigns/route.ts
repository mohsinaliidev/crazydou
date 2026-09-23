import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { campaignCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";

export async function GET() {
  try {
    const userId = await requireUserId();
    const campaigns = await prisma.campaign.findMany({
      where: { userId },
      include: { ads: true },
      orderBy: { startDate: "desc" },
    });
    return NextResponse.json({ campaigns });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const body = campaignCreateSchema.parse(await request.json());

    const campaign = await prisma.campaign.create({
      data: { ...body, userId, status: "DRAFT" },
    });

    return NextResponse.json({ campaign }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
