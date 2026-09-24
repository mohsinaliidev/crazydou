import Link from "next/link";
import { Library } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CrazydouPrompt } from "@/features/marketing/components/crazydou-prompt";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden bg-background py-20 sm:py-28">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
            backgroundImage:
            "radial-gradient(50% 60% at 50% 100%, rgba(124,58,237,0.12), transparent 70%)",
        }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Tell Crazydou what you want done.
        </h2>
        <CrazydouPrompt className="mt-8" />
        <div className="mt-6">
          <Button
            variant="ghost"
            className="gap-1.5 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            nativeButton={false}
            render={<Link href="/community" />}
          >
            <Library className="size-4" /> Explore Templates
          </Button>
        </div>
      </div>
    </section>
  );
}
