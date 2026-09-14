import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { contentCreateSchema } from "@/lib/validation/schemas";
import { handleRouteError } from "@/lib/api/errors";
import { getAITextProvider } from "@/lib/ai";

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

    // Kick off generation synchronously against the AI provider layer for now.
    // Once the job queue (BullMQ) is wired to a real worker, this call moves
    // into a `content-generation` job instead of running inline.
    if (body.prompt) {
      const provider = getAITextProvider();
      const generated = await provider.generateText(body.prompt, { purpose: "caption" });

      await prisma.content.update({
        where: { id: content.id },
        data: {
          status: "PENDING_REVIEW",
          captions: { create: { text: generated.text, hashtags: generated.hashtags ?? [] } },
        },
      });
    }

    const result = await prisma.content.findUnique({
      where: { id: content.id },
      include: { captions: true },
    });

    return NextResponse.json({ content: result }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
