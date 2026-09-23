import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { socialAccountCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";

export async function GET() {
  try {
    const userId = await requireUserId();
    const accounts = await prisma.socialAccount.findMany({
      where: { userId },
      select: {
        id: true,
        platform: true,
        accountName: true,
        status: true,
        connectedAt: true,
        tokenExpiresAt: true,
      },
      orderBy: { connectedAt: "desc" },
    });
    return NextResponse.json({ accounts });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const body = socialAccountCreateSchema.parse(await request.json());

    const account = await prisma.socialAccount.create({
      data: { ...body, userId },
      select: {
        id: true,
        platform: true,
        accountName: true,
        status: true,
        connectedAt: true,
      },
    });

    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
