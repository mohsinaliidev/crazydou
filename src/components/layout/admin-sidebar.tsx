"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { ADMIN_NAV_ITEMS } from "@/config/admin-navigation";
import { cn } from "@/lib/utils";

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-56 shrink-0 flex-col border-r border-border bg-surface-raised lg:flex">
      <div className="flex h-12 items-center gap-2 border-b border-border px-4">
        <div className="flex size-6 items-center justify-center rounded-md bg-danger/15 text-danger">
          <ShieldAlert className="size-3.5" aria-hidden="true" />
        </div>
        <span className="text-sm font-semibold tracking-tight">Crazydou Admin</span>
      </div>
      <nav className="flex-1 overflow-y-auto px-2 py-3">
        <ul className="space-y-0.5">
          {ADMIN_NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors duration-[var(--duration-fast)]",
                    active
                      ? "bg-danger/10 text-foreground font-medium"
                      : "text-foreground/72 hover:bg-surface-hover hover:text-foreground",
                  )}
                >
                  <Icon className={cn("size-4", active ? "text-danger" : "text-foreground/65")} aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
