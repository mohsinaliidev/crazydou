import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { generateFaqBlock, isQuestionKeyword } from "@/lib/seo/content-blocks";
import { buildFaqSchema } from "@/lib/seo/schema-markup";
import { getAITextProvider } from "@/lib/ai";

const MAX_QUESTIONS = 5;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const page = await prisma.pageSEO.findFirst({ where: { id: pageId, websiteId } });
    if (!page) throw new NotFoundError("Page not found");

    const keywords = await prisma.keyword.findMany({ where: { websiteId } });
    const questions = keywords
      .map((k) => k.term)
      .filter(isQuestionKeyword)
      .slice(0, MAX_QUESTIONS);

    if (questions.length === 0) {
      return NextResponse.json(
        { error: "No question-style keywords yet — run keyword expansion first." },
        { status: 422 }
      );
    }

    const provider = getAITextProvider();
    const faq = await generateFaqBlock(provider, {
      pageTopic: page.selectedTitle ?? page.url,
      questions,
    });

    const jsonLd = buildFaqSchema({ qa: faq });
    const schema = await prisma.schemaMarkup.create({
      data: { pageId, schemaType: "FAQPage", jsonLd: jsonLd as unknown as Prisma.InputJsonValue },
    });

    return NextResponse.json({ faq, schema }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
