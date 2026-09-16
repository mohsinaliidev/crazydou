import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { clusterKeywords, slugify } from "@/lib/seo/clustering";
import { getAITextProvider } from "@/lib/ai";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const clusters = await prisma.keywordCluster.findMany({
      where: { websiteId },
      include: { keywords: { include: { keyword: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ clusters });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const keywords = await prisma.keyword.findMany({ where: { websiteId } });
    if (keywords.length === 0) {
      return NextResponse.json({ error: "No keywords to cluster yet" }, { status: 422 });
    }

    const provider = getAITextProvider();
    const groups = await clusterKeywords(
      keywords.map((k) => ({ id: k.id, term: k.term })),
      (text) => provider.embed(text)
    );

    // Replace, rather than append, so re-clustering doesn't accumulate stale groups.
    await prisma.keywordCluster.deleteMany({ where: { websiteId } });

    const clusters = [];
    for (const group of groups) {
      const primaryKeyword = keywords.find((k) => k.id === group.primaryKeywordId)!;
      const cluster = await prisma.keywordCluster.create({
        data: {
          websiteId,
          name: primaryKeyword.term,
          pillarKeywordId: primaryKeyword.id,
          urlSlug: slugify(primaryKeyword.term),
          keywords: { create: group.keywordIds.map((keywordId) => ({ keywordId })) },
        },
        include: { keywords: { include: { keyword: true } } },
      });
      clusters.push(cluster);
    }

    return NextResponse.json({ clusters }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
