import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { advertisementCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: campaignId } = await params;

    const campaign = await prisma.campaign.findFirst({ where: { id: campaignId, userId } });
    if (!campaign) {
      throw new NotFoundError("Campaign not found");
    }

    const body = advertisementCreateSchema.parse(await request.json());

    const ad = await prisma.advertisement.create({
      data: { ...body, campaignId },
    });

    return NextResponse.json({ ad }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
