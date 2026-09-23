import { NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { assertWebsiteOwnership } from "@/lib/api/website-ownership";
import { getKeywordResearchQueue } from "@/lib/queue/queues";
import { z } from "zod";

const expandSchema = z.object({ seedKeyword: z.string().min(1) });

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await requireUserId();
    const { id: websiteId } = await params;
    await assertWebsiteOwnership(userId, websiteId);

    const { seedKeyword } = expandSchema.parse(await request.json());

    await getKeywordResearchQueue().add("expand", { websiteId, seedKeyword });

    return NextResponse.json({ status: "queued" }, { status: 202 });
  } catch (error) {
    return handleRouteError(error);
  }
}
