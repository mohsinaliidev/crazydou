import Image from "next/image";

/** A real screenshot of the running app in a minimal window frame — no mock-ups. */
export function ProductShot({ src, alt, priority = false }: { src: string; alt: string; priority?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-strong bg-surface shadow-2xl shadow-black/40">
      <div className="flex items-center gap-1.5 border-b border-border bg-surface-raised px-4 py-2.5" aria-hidden="true">
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
        <span className="size-2.5 rounded-full bg-white/15" />
      </div>
      <Image src={src} alt={alt} width={1440} height={900} priority={priority} unoptimized className="h-auto w-full" />
    </div>
  );
}
