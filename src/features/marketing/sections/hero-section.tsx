import Link from "next/link";
import { ArrowRight, Server } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductShot } from "@/features/marketing/components/product-shot";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-background pt-16 pb-16 sm:pt-24 sm:pb-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(60% 45% at 50% 0%, oklch(0.68 0.22 302 / 0.22), transparent 70%), radial-gradient(35% 35% at 88% 12%, oklch(0.68 0.18 253 / 0.16), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div className="mx-auto mb-5 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1 text-xs text-muted-foreground">
          <Server className="size-3" /> Self-hosted — no per-request limits
        </div>
        <h1 className="text-5xl font-semibold tracking-tight text-foreground sm:text-7xl">
          SEO and social content,
          <span className="block">
            actually{" "}
            <span className="bg-gradient-to-r from-accent-purple via-accent-blue to-accent-cyan bg-clip-text font-mono font-medium text-transparent italic">
              automated
            </span>
            .
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base text-muted-foreground">
          Crazydou crawls your site, expands and clusters keywords, and drafts captions and voice-overs — with a
          ChatGPT-style assistant alongside it — all running on models you host yourself.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button
            size="lg"
            className="gap-1.5 bg-gradient-to-r from-accent-purple to-accent-blue px-5 text-white hover:opacity-95"
            nativeButton={false}
            render={<Link href="/register" />}
          >
            Get started <ArrowRight className="size-4" />
          </Button>
          <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/login" />}>
            Sign in
          </Button>
        </div>
      </div>

      <div className="relative mx-auto mt-14 max-w-5xl px-4 sm:px-6">
        <ProductShot src="/screens/chat.png" alt="The Crazydou chat: a conversation with an attached PDF and a streamed answer" priority />
      </div>
    </section>
  );
}
