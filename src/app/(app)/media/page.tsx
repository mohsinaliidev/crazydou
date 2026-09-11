import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Media Studio" };

export default function MediaStudioPage() {
  return (
    <ComingSoonPage
      title="Media Studio"
      description="Generate images, video, audio, and manage media assets and history."
    />
  );
}
