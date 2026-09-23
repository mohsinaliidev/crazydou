import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { getAITextProvider } from "@/lib/ai";

const bodySchema = z.object({ content: z.string().min(1).max(8000) });

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: conversationId } = await params;

    const conversation = await prisma.conversation.findFirst({
      where: { id: conversationId, userId },
      include: { messages: { orderBy: { createdAt: "asc" } } },
    });
    if (!conversation) throw new NotFoundError("Conversation not found");

    const { content } = bodySchema.parse(await request.json());

    await prisma.chatMessage.create({
      data: { conversationId, role: "USER", content },
    });

    if (!conversation.title) {
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { title: content.slice(0, 60) },
      });
    }

    const history = [
      ...conversation.messages.map((m) => ({
        role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      })),
      { role: "user" as const, content },
    ];

    const provider = getAITextProvider();
    const encoder = new TextEncoder();
    let fullResponse = "";

    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of provider.chatStream(history)) {
            fullResponse += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
        } catch (error) {
          console.error("chatStream error:", error);
        } finally {
          if (fullResponse.trim()) {
            await prisma.chatMessage.create({
              data: { conversationId, role: "ASSISTANT", content: fullResponse },
            });
            await prisma.conversation.update({
              where: { id: conversationId },
              data: { updatedAt: new Date() },
            });
          }
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
