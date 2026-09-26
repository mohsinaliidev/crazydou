import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { websiteCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";
import { normalizePublicSite, InvalidSiteError } from "@/lib/seo/net/public-url";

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

    let domainUrl: string;
    try {
      domainUrl = await normalizePublicSite(body.domainUrl);
    } catch (error) {
      if (error instanceof InvalidSiteError) return NextResponse.json({ error: error.message }, { status: 422 });
      throw error;
    }

    const existing = await prisma.website.findUnique({
      where: { userId_domainUrl: { userId, domainUrl } },
    });
    if (existing) {
      return NextResponse.json({ error: "Website already added" }, { status: 409 });
    }

    const website = await prisma.website.create({
      data: { domainUrl, maxPages: body.maxPages, userId },
    });

    return NextResponse.json({ website }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
