import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { generateContextualAltText } from "@/lib/seo/images";
import { getAITextProvider } from "@/lib/ai";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; pageId: string; imageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId, imageId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const page = await prisma.pageSEO.findFirst({ where: { id: pageId, websiteId } });
    if (!page) throw new NotFoundError("Page not found");

    const image = await prisma.imageAsset.findFirst({ where: { id: imageId, pageId } });
    if (!image) throw new NotFoundError("Image not found");

    const altText = await generateContextualAltText(getAITextProvider(), {
      imageUrl: image.originalUrl,
      pageTitle: page.selectedTitle,
      pageUrl: page.url,
    });

    const updated = await prisma.imageAsset.update({
      where: { id: imageId },
      data: { altText, altTextStatus: "GENERATED" },
    });

    return NextResponse.json({
      image: updated,
      note: "Generated from filename and page context, not by viewing the image — a vision model isn't connected yet.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
