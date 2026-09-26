import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function FinalCta() {
  return (
    <section className="relative overflow-hidden border-t border-border bg-background py-20 sm:py-28">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "radial-gradient(50% 60% at 50% 100%, oklch(0.68 0.22 302 / 0.18), transparent 70%)" }}
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Bring your own server. Keep your data.</h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          Create an account and start with the chat, then point SEO Studio at your first site.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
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
    </section>
  );
}
