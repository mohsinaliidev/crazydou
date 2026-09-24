"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles } from "lucide-react";
import { NAV_SECTIONS } from "@/config/navigation";
import { cn } from "@/lib/utils";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-surface-raised lg:flex">
      <div className="flex h-12 items-center gap-2 border-b border-border px-4">
        <div className="flex size-6 items-center justify-center rounded-md bg-accent-purple/15 text-accent-purple">
          <Sparkles className="size-3.5" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold tracking-tight">Crazydou</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label} className="mb-4">
            <p className="px-2 pb-1 text-[11px] font-medium tracking-wide text-foreground/60 uppercase">
              {section.label}
            </p>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const active = pathname === item.href || pathname?.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors duration-[var(--duration-fast)]",
                        active
                          ? "bg-accent-purple/12 text-foreground font-medium"
                          : "text-foreground/72 hover:bg-surface-hover hover:text-foreground",
                      )}
                    >
                      <Icon className={cn("size-4", active ? "text-accent-purple" : "text-foreground/65")} aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
