import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { contentCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";
import { getContentGenerationQueue } from "@/lib/queue/queues";

export async function GET(request: Request) {
  try {
    const userId = await requireUserId();
    const status = new URL(request.url).searchParams.get("status");

    const content = await prisma.content.findMany({
      where: { userId, ...(status ? { status: status as never } : {}) },
      include: { captions: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ content });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const body = contentCreateSchema.parse(await request.json());

    const content = await prisma.content.create({
      data: {
        userId,
        socialAccountId: body.socialAccountId,
        type: body.type,
        prompt: body.prompt,
        title: body.title,
        description: body.description,
        status: "DRAFT",
      },
    });

    if (body.prompt) {
      await getContentGenerationQueue().add("generate", { contentId: content.id });
    }

    return NextResponse.json({ content }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
