import Link from "next/link";
import { Sparkles } from "lucide-react";

const COLUMNS = [
  {
    heading: "Product",
    links: [
      { label: "Automations", href: "/automations" },
      { label: "Agents", href: "/agents" },
      { label: "Models", href: "/models" },
      { label: "Runs", href: "/runs" },
      { label: "Templates", href: "/community" },
    ],
  },
  {
    heading: "Studios",
    links: [
      { label: "SEO", href: "/seo" },
      { label: "Marketing", href: "/marketing" },
      { label: "Social", href: "/social" },
      { label: "China", href: "/china" },
      { label: "Media", href: "/media" },
      { label: "Developer", href: "/developer" },
    ],
  },
  {
    heading: "Platform",
    links: [
      { label: "Apps", href: "/apps" },
      { label: "Connections", href: "/connections" },
      { label: "API", href: "/settings" },
      { label: "MCP", href: "/tools" },
      { label: "Community", href: "/community" },
    ],
  },
  {
    heading: "Resources",
    links: [
      { label: "Documentation", href: "/community" },
      { label: "Experts", href: "/experts" },
      { label: "Pricing", href: "/community" },
      { label: "Help", href: "/community" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "/" },
      { label: "Contact", href: "/experts" },
      { label: "Privacy", href: "/" },
      { label: "Terms", href: "/" },
      { label: "Security", href: "/" },
    ],
  },
];

export function MarketingFooter() {
  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-[#050408] pt-16 pb-8">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(to right, transparent, rgba(124,58,237,0.4), transparent)" }}
        aria-hidden="true"
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2">
              <div className="flex size-6 items-center justify-center rounded-md bg-gradient-to-br from-accent-purple to-accent-blue text-white">
                <Sparkles className="size-3.5" />
              </div>
              <span className="text-sm font-semibold text-white">Crazydou</span>
            </div>
            <p className="mt-2 text-xs text-white/40">AI Work Operating System</p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.heading}>
              <p className="text-xs font-medium tracking-wide text-white/40 uppercase">{column.heading}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="text-sm text-white/60 hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/5 pt-6 text-xs text-white/35 sm:flex-row">
          <p>© {new Date().getFullYear()} Crazydou. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/" className="hover:text-white/60">English</Link>
            <Link href="/" className="hover:text-white/60">GitHub</Link>
            <Link href="/" className="hover:text-white/60">X</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
