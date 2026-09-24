"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV = [{ label: "SEO Studio", href: "/seo" }];

export function MarketingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 flex justify-center px-3 pt-3 sm:px-4">
      <div
        className={cn(
          "flex w-full max-w-6xl items-center gap-2 rounded-2xl border px-3 py-2 transition-all duration-[var(--duration-normal)]",
          scrolled
            ? "border-border bg-background/90 shadow-[0_8px_30px_-12px_rgba(15,23,42,0.18)] backdrop-blur-md"
            : "border-border/70 bg-background/85 backdrop-blur-sm",
        )}
      >
        <Link href="/" className="flex items-center gap-2 pl-1">
          <div className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-accent-purple to-accent-blue text-white">
            <Sparkles className="size-3.5" aria-hidden="true" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">Crazydou</span>
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Button variant="ghost" size="sm" className="text-muted-foreground hover:bg-surface-hover hover:text-foreground" nativeButton={false} render={<Link href="/login" />}>
            Sign In
          </Button>
          <Button size="sm" className="gap-1.5 bg-gradient-to-r from-accent-purple to-accent-blue text-white hover:opacity-90" nativeButton={false} render={<Link href="/register" />}>
            Get Started
          </Button>
        </div>

        <Button
          variant="ghost"
          size="icon-sm"
          className="ml-auto text-foreground lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </Button>
      </div>

      <Sheet open={mobileOpen} onOpenChange={(next) => setMobileOpen(next)}>
        <SheetContent side="right" className="w-full sm:max-w-sm">
          <SheetHeader>
            <SheetTitle>Crazydou</SheetTitle>
          </SheetHeader>
          <div className="flex-1 space-y-5 overflow-y-auto px-4 pb-4">
            <div className="space-y-0.5">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-2 py-2 text-sm hover:bg-surface-hover"
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <div className="flex flex-col gap-2 pt-2">
              <Button variant="outline" nativeButton={false} render={<Link href="/login" onClick={() => setMobileOpen(false)} />}>
                Sign In
              </Button>
              <Button className="bg-gradient-to-r from-accent-purple to-accent-blue text-white" nativeButton={false} render={<Link href="/register" onClick={() => setMobileOpen(false)} />}>
                Get Started
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
