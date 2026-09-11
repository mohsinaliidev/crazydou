import Image from "next/image";
import { StatusBadge } from "@/components/shared/status-badge";
import { searchPexelsPhoto } from "@/lib/media/pexels";

export async function MarketingPreviewVisual() {
  const photo = await searchPexelsPhoto("marketing campaign creative advertising");

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-neutral-200 bg-gradient-to-br from-accent-purple/15 via-accent-blue/10 to-accent-cyan/10">
        {photo ? (
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="(min-width: 1024px) 480px, 100vw"
            className="object-cover"
          />
        ) : null}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <StatusBadge label="Creative Agent" tone="purple" />
        <StatusBadge label="Meta Ads" tone="neutral" />
        <StatusBadge label="Pending approval" tone="warning" />
      </div>
    </div>
  );
}
