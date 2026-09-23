import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { getAITextProvider, getAIImageProvider, getAIVoiceProvider } from "@/lib/ai";
import { persistDataUri } from "@/lib/storage/minio";
import type { ContentGenerationJob } from "@/lib/queue/queues";

export async function processContentGeneration(job: Job<ContentGenerationJob>) {
  const { contentId } = job.data;

  const content = await prisma.content.findUnique({ where: { id: contentId } });
  if (!content) return;

  const prompt = content.prompt ?? content.title ?? "social media post";

  if (content.type === "IMAGE" || content.type === "AD") {
    const image = await getAIImageProvider().generateImage(prompt);
    const imageUrl = await persistDataUri(image.url, `content/${content.userId}/images`);
    await prisma.content.update({
      where: { id: contentId },
      data: { imageUrl, status: "PENDING_REVIEW" },
    });
  } else if (content.type === "VOICE") {
    const voice = await getAIVoiceProvider().generateVoice(prompt);
    const voiceUrl = await persistDataUri(voice.url, `content/${content.userId}/voice`);
    await prisma.content.update({
      where: { id: contentId },
      data: { voiceUrl, status: "PENDING_REVIEW" },
    });
  } else {
    const text = await getAITextProvider().generateText(prompt, { purpose: "caption" });
    await prisma.content.update({
      where: { id: contentId },
      data: {
        status: "PENDING_REVIEW",
        captions: { create: { text: text.text, hashtags: text.hashtags ?? [] } },
      },
    });
  }
}
