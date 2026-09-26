import { prisma } from "@/lib/prisma";
import { getAITextProvider } from "@/lib/ai";
import type { ChatMessageInput } from "@/lib/ai/types";
import { getPrivateObjectBuffer } from "@/lib/storage/minio";
import type { ChatMode, ChatStreamEvent } from "./events";

/**
 * The real speed/depth trade-off on a CPU-hosted model — the analogue of
 * ChatGPT's "Medium". Deliberately no num_ctx here: Ollama reloads the whole
 * model whenever num_ctx differs between requests, so context size is fixed
 * server-wide (OLLAMA_CONTEXT_LENGTH in docker-compose) and only settings that
 * are free to change per request are varied.
 */
const MODE_OPTIONS: Record<ChatMode, Record<string, number>> = {
  fast: { num_predict: 400, temperature: 0.6 },
  balanced: { num_predict: 1200, temperature: 0.7 },
  thorough: { num_predict: 3000, temperature: 0.7 },
};

// Prompt-processing on CPU is the slow part, so document text is budgeted:
// the file you just attached gets real room, older turns get a sliver.
const LATEST_DOC_BUDGET = 10_000;
const OLDER_DOC_BUDGET = 3_000;
const HISTORY_CHAR_BUDGET = 16_000;

const BASE_SYSTEM_PROMPT = [
  "You are Crazy Dou, a helpful, accurate assistant.",
  "Answer directly and clearly. Use Markdown for formatting, and put any code in fenced code blocks with a language tag.",
  "If you are unsure or don't have the information, say so instead of guessing.",
  "Attached documents appear inside <attachment> tags in the user's message — you can read that text directly, so never say you can't open or access an attachment. Ground your answer in it, and say plainly when something isn't in it.",
].join(" ");

const VOICE_SYSTEM_PROMPT =
  "This is a live spoken conversation. Reply in one to three short, natural sentences, as you would say them out loud. No Markdown, no lists, no code blocks, no emojis.";

const encoder = new TextEncoder();
const line = (event: ChatStreamEvent) => encoder.encode(`${JSON.stringify(event)}\n`);

interface BuiltContext {
  messages: ChatMessageInput[];
  model: string | undefined;
  hasImage: boolean;
}

async function buildContext(conversationId: string, userId: string, voice: boolean): Promise<BuiltContext> {
  const [rows, user] = await Promise.all([
    prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      include: { attachments: true },
    }),
    prisma.user.findUnique({ where: { id: userId }, select: { customInstructions: true } }),
  ]);

  const system = [
    BASE_SYSTEM_PROMPT,
    user?.customInstructions?.trim() ? `The user's custom instructions:\n${user.customInstructions.trim()}` : "",
    voice ? VOICE_SYSTEM_PROMPT : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const lastIndex = rows.length - 1;
  const history: ChatMessageInput[] = [];
  let hasImage = false;
  let used = 0;

  // Walk newest → oldest so the recent turns always survive the budget.
  for (let i = lastIndex; i >= 0; i--) {
    const row = rows[i];
    if (row.role === "ASSISTANT") {
      const cost = row.content.length;
      if (used + cost > HISTORY_CHAR_BUDGET && history.length > 0) break;
      used += cost;
      history.unshift({ role: "assistant", content: row.content });
      continue;
    }

    const isLatest = i === lastIndex;
    const docs = row.attachments.filter((a) => a.kind === "DOCUMENT" && a.extractedText);
    const images = row.attachments.filter((a) => a.kind === "IMAGE");

    let content = row.content;
    if (docs.length > 0) {
      // Documents go *before* the question, in explicit tags — small models
      // otherwise treat trailing text as noise and hedge that they "can't open" the file.
      const budget = Math.floor((isLatest ? LATEST_DOC_BUDGET : OLDER_DOC_BUDGET) / docs.length);
      const blocks = docs.map((doc) => {
        const text = doc.extractedText!;
        const clipped = text.length > budget ? `${text.slice(0, budget)}\n[…truncated, ${text.length - budget} more characters]` : text;
        return `<attachment name="${doc.name}">\n${clipped}\n</attachment>`;
      });
      content = `The user attached ${docs.length === 1 ? "a file" : `${docs.length} files`}; its text is included below.\n\n${blocks.join("\n\n")}\n\n${row.content.trim() || "Summarize the attached file."}`;
    }

    const message: ChatMessageInput = { role: "user", content: content.trim() || "(see attachment)" };
    if (images.length > 0) {
      if (isLatest) {
        hasImage = true;
        message.images = await Promise.all(
          images.map(async (img) => (await getPrivateObjectBuffer(img.storageKey)).toString("base64"))
        );
      } else {
        message.content += `\n\n[The user attached ${images.length === 1 ? "an image" : `${images.length} images`} here: ${images.map((i) => i.name).join(", ")}]`;
      }
    }

    const cost = message.content.length;
    if (used + cost > HISTORY_CHAR_BUDGET && history.length > 0) break;
    used += cost;
    history.unshift(message);
  }

  const visionModel = process.env.OLLAMA_VISION_MODEL ?? "llava";
  return {
    messages: [{ role: "system", content: system }, ...history],
    model: hasImage && getAITextProvider().name === "ollama" ? visionModel : undefined,
    hasImage,
  };
}

async function generateTitle(firstText: string, attachmentNames: string[]): Promise<string | null> {
  const subject = firstText.trim() || attachmentNames.join(", ");
  if (!subject) return null;
  try {
    const result = await getAITextProvider().generateText(
      `Write a concise 2-5 word title for a conversation that begins with the message below. Reply with only the title — no quotes, no trailing punctuation.\n\nMessage: ${subject.slice(0, 300)}`
    );
    const title = result.text.split("\n")[0].replace(/^["'“”‘’\s]+|["'“”‘’.\s]+$/g, "").slice(0, 60);
    return title.length >= 2 ? title : null;
  } catch {
    return null;
  }
}

/**
 * Streams the assistant's reply for a conversation whose last message is the
 * user's, and persists it. Aborting (Stop, closed tab) cancels the upstream
 * Ollama generation so it stops burning CPU, and whatever was already
 * generated is still saved.
 */
export function streamReply(params: {
  conversationId: string;
  userId: string;
  userMessageId: string | null;
  mode: ChatMode;
  voice: boolean;
  requestSignal: AbortSignal;
}): ReadableStream<Uint8Array> {
  const upstream = new AbortController();
  params.requestSignal.addEventListener("abort", () => upstream.abort(), { once: true });
  let closed = false;

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatStreamEvent) => {
        if (closed) return;
        try {
          controller.enqueue(line(event));
        } catch {
          closed = true;
        }
      };

      send({ t: "meta", userMessageId: params.userMessageId });

      let full = "";
      let failed = false;
      try {
        const context = await buildContext(params.conversationId, params.userId, params.voice);
        const options = params.voice
          ? { ...MODE_OPTIONS.fast, num_predict: 220 }
          : MODE_OPTIONS[params.mode];

        for await (const chunk of getAITextProvider().chatStream(context.messages, {
          model: context.model,
          signal: upstream.signal,
          options,
        })) {
          full += chunk;
          send({ t: "delta", v: chunk });
        }
      } catch (error) {
        if (!upstream.signal.aborted) {
          failed = true;
          console.error("chat generation failed:", error);
          send({ t: "error", v: "The model didn't respond. Give it a moment and try again." });
        }
      }

      let assistantMessageId: string | null = null;
      if (full.trim()) {
        const saved = await prisma.chatMessage.create({
          data: { conversationId: params.conversationId, role: "ASSISTANT", content: full },
        });
        assistantMessageId = saved.id;
        await prisma.conversation.update({ where: { id: params.conversationId }, data: { updatedAt: new Date() } });
      }
      send({ t: "done", assistantMessageId });

      // First finished exchange → give the chat a real title instead of a truncated first line.
      if (assistantMessageId && !failed && !upstream.signal.aborted) {
        const assistantCount = await prisma.chatMessage.count({
          where: { conversationId: params.conversationId, role: "ASSISTANT" },
        });
        if (assistantCount === 1) {
          const first = await prisma.chatMessage.findFirst({
            where: { conversationId: params.conversationId, role: "USER" },
            orderBy: { createdAt: "asc" },
            include: { attachments: { select: { name: true } } },
          });
          const title = first ? await generateTitle(first.content, first.attachments.map((a) => a.name)) : null;
          if (title) {
            await prisma.conversation.update({ where: { id: params.conversationId }, data: { title } });
            send({ t: "title", v: title });
          }
        }
      }

      if (!closed) {
        closed = true;
        try {
          controller.close();
        } catch {
          /* already closed by the client */
        }
      }
    },
    cancel() {
      closed = true;
      upstream.abort();
    },
  });
}

export const NDJSON_HEADERS = {
  "Content-Type": "application/x-ndjson; charset=utf-8",
  "Cache-Control": "no-cache, no-transform",
  "X-Accel-Buffering": "no",
};
