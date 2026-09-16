import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { fetchSinglePage } from "@/lib/seo/crawler";
import { suggestInternalLinks, type LinkTarget } from "@/lib/seo/link-suggestions";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const page = await prisma.pageSEO.findFirst({ where: { id: pageId, websiteId } });
    if (!page) throw new NotFoundError("Page not found");

    const [clusters, existingLinks] = await Promise.all([
      prisma.keywordCluster.findMany({
        where: { websiteId },
        include: { keywords: { include: { keyword: true } } },
      }),
      prisma.linkRecord.findMany({ where: { websiteId, sourceUrl: page.url, type: "INTERNAL" } }),
    ]);

    const crawled = await fetchSinglePage(page.url);

    const targets: LinkTarget[] = clusters
      .filter((c) => c.urlSlug)
      .map((c) => ({
        url: `${new URL(page.url).origin}/${c.urlSlug}`,
        anchorCandidates: c.keywords.map((k) => k.keyword.term),
      }));

    const suggestions = suggestInternalLinks(
      {
        url: page.url,
        bodyText: crawled.bodyText,
        existingLinkTargets: new Set(existingLinks.map((l) => l.targetUrl)),
      },
      targets
    );

    return NextResponse.json({ suggestions });
  } catch (error) {
    return handleRouteError(error);
  }
}
