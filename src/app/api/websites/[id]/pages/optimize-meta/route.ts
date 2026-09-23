import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { generateMetaVariants } from "@/lib/seo/meta";
import { getAITextProvider } from "@/lib/ai";

const MAX_PAGES_PER_REQUEST = 10;

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    const website = await assertWebsiteOwnership(userId, websiteId);

    const latestAudit = await prisma.auditRun.findFirst({
      where: { websiteId, status: "COMPLETED" },
      orderBy: { startedAt: "desc" },
      include: { pageCrawls: { where: { statusCode: { lt: 400 } }, take: MAX_PAGES_PER_REQUEST } },
    });

    if (!latestAudit || latestAudit.pageCrawls.length === 0) {
      return NextResponse.json(
        { error: "Run a website audit first — meta generation needs crawled pages." },
        { status: 422 }
      );
    }

    const provider = getAITextProvider();
    const pages = [];

    for (const crawl of latestAudit.pageCrawls) {
      const result = await generateMetaVariants(provider, {
        url: crawl.url,
        currentTitle: crawl.title,
        currentDescription: crawl.metaDescription,
        brandName: website.domainUrl.replace(/^https?:\/\//, "").split(".")[0],
      });

      const page = await prisma.pageSEO.upsert({
        where: { websiteId_url: { websiteId, url: crawl.url } },
        create: {
          websiteId,
          url: crawl.url,
          titleVariants: result.titleVariants,
          descriptionVariants: result.descriptionVariants,
          selectedTitle: result.titleVariants[0],
          selectedDescription: result.descriptionVariants[0],
        },
        update: {
          titleVariants: result.titleVariants,
          descriptionVariants: result.descriptionVariants,
          selectedTitle: result.titleVariants[0],
          selectedDescription: result.descriptionVariants[0],
        },
      });
      pages.push(page);
    }

    return NextResponse.json({ pages }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
