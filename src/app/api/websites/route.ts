import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { websiteCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";

export async function GET() {
  try {
    const userId = await requireUserId();
    const websites = await prisma.website.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ websites });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const body = websiteCreateSchema.parse(await request.json());

    const existing = await prisma.website.findUnique({
      where: { userId_domainUrl: { userId, domainUrl: body.domainUrl } },
    });
    if (existing) {
      return NextResponse.json({ error: "Website already added" }, { status: 409 });
    }

    const website = await prisma.website.create({
      data: { ...body, userId },
    });

    return NextResponse.json({ website }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
