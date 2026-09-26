import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { fetchPageSignals } from "@/lib/seo/crawler";
import { suggestInternalLinks, type LinkTarget } from "@/lib/seo/link-suggestions";

/** "Best Plumber in Lahore | Acme" → ["Best Plumber in Lahore", "Acme"] — usable anchor candidates. */
const titleParts = (title: string | null) => (title ?? "").split(/\s[|–—-]\s/).map((s) => s.trim()).filter((s) => s.length >= 4);

export async function GET(_request: Request, { params }: { params: Promise<{ id: string; pageId: string }> }) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const page = await prisma.pageSEO.findFirst({ where: { id: pageId, websiteId } });
    if (!page) throw new NotFoundError("Page not found");

    const latest = await prisma.auditRun.findFirst({
      where: { websiteId, status: "COMPLETED" },
      orderBy: { startedAt: "desc" },
      include: { pageCrawls: { where: { statusCode: 200, indexable: true }, select: { url: true, title: true, signals: true } } },
    });
    if (!latest) return NextResponse.json({ suggestions: [] });

    const clusters = await prisma.keywordCluster.findMany({ where: { websiteId }, include: { keywords: { include: { keyword: true } } } });
    const existingLinks = await prisma.linkRecord.findMany({ where: { websiteId, sourceUrl: page.url, type: "INTERNAL" }, select: { targetUrl: true } });
    const current = await fetchPageSignals(page.url);

    // Only pages that actually exist can be link targets. Their anchors come from their own headline and
    // from any keyword cluster that mentions them — never from a URL we made up.
    const targets: LinkTarget[] = latest.pageCrawls
      .filter((p) => p.url !== page.url)
      .map((p) => {
        const h1 = ((p.signals as { h1?: string[] } | null)?.h1 ?? [])[0];
        const label = `${p.title ?? ""} ${h1 ?? ""} ${p.url}`.toLowerCase();
        const clusterTerms = clusters.flatMap((c) => c.keywords.map((k) => k.keyword.term)).filter((term) => label.includes(term.toLowerCase()));
        return { url: p.url, anchorCandidates: [...(h1 ? [h1] : []), ...titleParts(p.title), ...clusterTerms] };
      })
      .filter((t) => t.anchorCandidates.length > 0);

    const suggestions = suggestInternalLinks(
      { url: page.url, bodyText: current.bodyText, existingLinkTargets: new Set(existingLinks.map((l) => l.targetUrl)) },
      targets
    );

    return NextResponse.json({ suggestions });
  } catch (error) {
    return handleRouteError(error);
  }
}
