import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";

export async function GET() {
  try {
    const userId = await requireUserId();
    const conversations = await prisma.conversation.findMany({
      where: { userId },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, createdAt: true, updatedAt: true },
    });
    return NextResponse.json({ conversations });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST() {
  try {
    const userId = await requireUserId();
    const conversation = await prisma.conversation.create({ data: { userId } });
    return NextResponse.json({ conversation }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
