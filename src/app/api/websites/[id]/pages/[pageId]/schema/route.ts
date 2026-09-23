import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError, NotFoundError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import {
  buildOrganizationSchema,
  buildLocalBusinessSchema,
  buildWebPageSchema,
  buildArticleSchema,
  buildHowToSchema,
  buildBreadcrumbSchema,
  buildServiceSchema,
  buildProductSchema,
  buildReviewSchema,
  validateSchema,
  type SchemaType,
} from "@/lib/seo/schema-markup";

const bodySchema = z.object({
  type: z.enum([
    "LocalBusiness",
    "Organization",
    "WebPage",
    "Article",
    "HowTo",
    "BreadcrumbList",
    "Service",
    "Product",
    "Review",
  ]),
  data: z.record(z.string(), z.any()),
});

// FAQPage is deliberately excluded — it has its own dedicated endpoint
// (POST .../faq) since it generates content via AI, not just formats data.
const BUILDERS: Record<
  Exclude<SchemaType, "FAQPage">,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (data: any) => ReturnType<typeof buildWebPageSchema>
> = {
  LocalBusiness: buildLocalBusinessSchema,
  Organization: buildOrganizationSchema,
  WebPage: buildWebPageSchema,
  Article: buildArticleSchema,
  HowTo: buildHowToSchema,
  BreadcrumbList: buildBreadcrumbSchema,
  Service: buildServiceSchema,
  Product: buildProductSchema,
  Review: buildReviewSchema,
};

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; pageId: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId, pageId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const page = await prisma.pageSEO.findFirst({ where: { id: pageId, websiteId } });
    if (!page) throw new NotFoundError("Page not found");

    const body = bodySchema.parse(await request.json());
    const builder = BUILDERS[body.type as keyof typeof BUILDERS];
    const jsonLd = builder(body.data);
    const { valid, missingFields } = validateSchema(jsonLd);

    if (!valid) {
      return NextResponse.json(
        { error: `Missing required fields for ${body.type}: ${missingFields.join(", ")}` },
        { status: 422 }
      );
    }

    const schema = await prisma.schemaMarkup.create({
      data: { pageId, schemaType: body.type, jsonLd: jsonLd as unknown as Prisma.InputJsonValue, validated: true },
    });

    return NextResponse.json({ schema }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
