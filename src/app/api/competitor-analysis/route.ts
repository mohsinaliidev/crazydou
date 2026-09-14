import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { competitorAnalysisCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";

export async function GET() {
  try {
    const userId = await requireUserId();
    const competitors = await prisma.competitorAnalysis.findMany({
      where: { userId },
      orderBy: { analyzedAt: "desc" },
    });
    return NextResponse.json({ competitors });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const body = competitorAnalysisCreateSchema.parse(await request.json());

    const competitor = await prisma.competitorAnalysis.create({
      data: { ...body, userId },
    });

    return NextResponse.json({ competitor }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
