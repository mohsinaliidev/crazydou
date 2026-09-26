import { z } from "zod";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";

const bodySchema = z.object({ customInstructions: z.string().max(1500) });

export async function GET() {
  try {
    const userId = await requireUserId();
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { customInstructions: true } });
    return NextResponse.json({ customInstructions: user?.customInstructions ?? "" });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const userId = await requireUserId();
    const { customInstructions } = bodySchema.parse(await request.json());
    await prisma.user.update({ where: { id: userId }, data: { customInstructions: customInstructions.trim() || null } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
