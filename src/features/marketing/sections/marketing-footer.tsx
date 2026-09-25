import Link from "next/link";
import { Sparkles } from "lucide-react";

const COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Chat", href: "/chat" },
      { label: "SEO Studio", href: "/seo" },
      { label: "Social Studio", href: "/social" },
    ],
  },
  {
    heading: "Account",
    links: [
      { label: "Sign in", href: "/login" },
      { label: "Get started", href: "/register" },
      { label: "Settings", href: "/settings" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface-raised pt-16 pb-8">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(to right, transparent, rgba(124,58,237,0.4), transparent)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(55% 100% at 50% 100%, rgba(236,72,153,0.13), transparent 72%), linear-gradient(to right, rgba(124,58,237,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(236,72,153,0.1) 1px, transparent 1px)",
          backgroundSize: "auto, 52px 52px, 52px 52px",
          maskImage: "linear-gradient(to top, black, transparent)",
        }}
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-accent-purple to-accent-blue text-white">
                <Sparkles className="size-3.5" />
              </div>
              <span className="text-sm font-semibold text-foreground">Crazydou</span>
            </div>
            <p className="mt-2 max-w-40 text-xs text-muted-foreground">Self-hosted SEO and social automation.</p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.heading}>
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{column.heading}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-muted-foreground hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Crazydou. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-foreground">English</Link>
            <Link href="/" className="hover:text-foreground">GitHub</Link>
            <Link href="/" className="hover:text-foreground">X</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
