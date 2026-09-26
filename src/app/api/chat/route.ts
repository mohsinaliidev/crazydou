import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";

export async function GET(request: Request) {
  try {
    const userId = await requireUserId();
    const q = new URL(request.url).searchParams.get("q")?.trim();

    const conversations = await prisma.conversation.findMany({
      where: {
        userId,
        ...(q
          ? {
              OR: [
                { title: { contains: q, mode: "insensitive" } },
                { messages: { some: { content: { contains: q, mode: "insensitive" } } } },
              ],
            }
          : {}),
      },
      orderBy: { updatedAt: "desc" },
      take: 200,
      select: { id: true, title: true, pinned: true, createdAt: true, updatedAt: true },
    });
    return NextResponse.json({ conversations });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST() {
  try {
    const userId = await requireUserId();
    const conversation = await prisma.conversation.create({
      data: { userId },
      select: { id: true, title: true, pinned: true, createdAt: true, updatedAt: true },
    });
    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
