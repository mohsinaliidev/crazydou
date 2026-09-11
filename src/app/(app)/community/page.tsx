import type { Metadata } from "next";
import { CommunityHome } from "@/features/community/components/community-home";

export const metadata: Metadata = { title: "Community" };

export default function CommunityPage() {
  return <CommunityHome />;
}
