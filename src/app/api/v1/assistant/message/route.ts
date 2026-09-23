import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { getAITextProvider } from "@/lib/ai";

const bodySchema = z.object({ message: z.string().min(1).max(8000) });

/**
 * Backs the frontend's CrazydouApiAdapter.sendAssistantMessage — a single
 * non-streaming request/reply, matching the AssistantChat component's
 * existing mutateAsync contract exactly, so nothing about that UI needed
 * to change. All messages for a given user collapse into one ongoing
 * "assistant widget" conversation rather than the multi-conversation
 * history the standalone /api/chat routes support.
 */
export async function POST(request: Request) {
  try {
    const userId = await requireUserId();
    const { message } = bodySchema.parse(await request.json());

    let conversation = await prisma.conversation.findFirst({
      where: { userId, title: ASSISTANT_WIDGET_TITLE },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { userId, title: ASSISTANT_WIDGET_TITLE },
        include: { messages: true },
      });
    }

    await prisma.chatMessage.create({
      data: { conversationId: conversation.id, role: "USER", content: message },
    });

    const history = [
      ...conversation.messages.map((m) => ({
        role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      })),
      { role: "user" as const, content: message },
    ];

    const provider = getAITextProvider();
    let reply = "";
    for await (const chunk of provider.chatStream(history)) {
      reply += chunk;
    }
    reply = reply.trim();

    await prisma.chatMessage.create({
      data: { conversationId: conversation.id, role: "ASSISTANT", content: reply },
    });
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    return NextResponse.json({ reply });
  } catch (error) {
    return handleRouteError(error);
  }
}

const ASSISTANT_WIDGET_TITLE = "__assistant_widget__";
