import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { getAITextProvider, getAIVisionProvider } from "@/lib/ai";
import { persistDataUri } from "@/lib/storage/minio";

// Ollama's default context window is small enough that dumping a whole
// document in verbatim risks pushing the actual question out of context —
// this keeps a large attached file from silently degrading answer quality.
const MAX_FILE_TEXT_CHARS = 8_000;

const bodySchema = z
  .object({
    content: z.string().max(8000).default(""),
    image: z.object({ base64: z.string(), mimeType: z.string() }).optional(),
    file: z.object({ name: z.string(), text: z.string() }).optional(),
  })
  .refine(
    (data) => data.content.trim().length > 0 || data.image || data.file,
    "Message cannot be empty"
  );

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

    const { content, image, file } = bodySchema.parse(await request.json());

    const encoder = new TextEncoder();

    // Image turns are answered directly by the vision model (grounded in
    // the actual pixels), not routed through the text model with a
    // filename reference — that's the whole point of "more accurate
    // results" from an attachment. llava's API here isn't wired for
    // token streaming, so the reply arrives as one chunk instead of
    // live-typing; the client shows an "analyzing image" state for that turn.
    if (image) {
      const imageUrl = await persistDataUri(`data:${image.mimeType};base64,${image.base64}`, `chat/${userId}/images`);
      const storedUserContent = `![attachment](${imageUrl})${content ? `\n\n${content}` : ""}`;

      await prisma.chatMessage.create({ data: { conversationId, role: "USER", content: storedUserContent } });
      if (!conversation.title) {
        await prisma.conversation.update({ where: { id: conversationId }, data: { title: content.slice(0, 60) || "Image" } });
      }

      const answer = await getAIVisionProvider().describeImage(
        image.base64,
        image.mimeType,
        content.trim() || "Describe this image and answer anything relevant about it."
      );
      await prisma.chatMessage.create({ data: { conversationId, role: "ASSISTANT", content: answer } });
      await prisma.conversation.update({ where: { id: conversationId }, data: { updatedAt: new Date() } });

      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(answer));
          controller.close();
        },
      });
      return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
    }

    // A text-file attachment stays on the normal streaming text path — only
    // the model-facing prompt for this turn is augmented with the file's
    // content; the stored/displayed message keeps just an attachment marker
    // so the thread doesn't get cluttered with the whole file every time
    // it's re-opened.
    const truncatedFileText = file ? file.text.slice(0, MAX_FILE_TEXT_CHARS) : null;
    const storedUserContent = file
      ? `📎 **${file.name}**${content ? `\n\n${content}` : ""}`
      : content;
    const modelFacingContent = file
      ? `Attached file "${file.name}":\n\n${truncatedFileText}\n\n---\n\n${content.trim() || "Summarize this file."}`
      : content;

    await prisma.chatMessage.create({ data: { conversationId, role: "USER", content: storedUserContent } });
    if (!conversation.title) {
      await prisma.conversation.update({
        where: { id: conversationId },
        data: { title: storedUserContent.slice(0, 60) },
      });
    }

    const history = [
      ...conversation.messages.map((m) => ({
        role: m.role === "USER" ? ("user" as const) : ("assistant" as const),
        content: m.content,
      })),
      { role: "user" as const, content: modelFacingContent },
    ];

    const provider = getAITextProvider();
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
