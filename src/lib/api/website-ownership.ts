import { prisma } from "@/lib/prisma";
import { NotFoundError } from "@/lib/api/errors";

export async function assertWebsiteOwnership(userId: string, websiteId: string) {
  const website = await prisma.website.findFirst({ where: { id: websiteId, userId } });
  if (!website) {
    throw new NotFoundError("Website not found");
  }
  return website;
}
