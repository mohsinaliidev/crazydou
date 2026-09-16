import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { generateDisavowFile, extractDomain } from "@/lib/seo/disavow";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const toxicLinks = await prisma.linkRecord.findMany({
      where: { websiteId, type: "EXTERNAL", toxic: true },
    });

    if (toxicLinks.length === 0) {
      return NextResponse.json(
        { error: "No links flagged as toxic yet — PATCH a link's toxic field first." },
        { status: 422 }
      );
    }

    const domains = toxicLinks.map((link) => extractDomain(link.targetUrl));
    const file = generateDisavowFile(domains);

    return new NextResponse(file, {
      headers: {
        "Content-Type": "text/plain",
        "Content-Disposition": "attachment; filename=disavow.txt",
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
