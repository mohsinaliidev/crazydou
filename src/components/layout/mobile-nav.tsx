"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { NAV_SECTIONS, MOBILE_NAV_ITEMS } from "@/config/navigation";
import { useUiStore } from "@/lib/store/ui-store";
import { cn } from "@/lib/utils";

export function MobileNavSheet() {
  const isOpen = useUiStore((s) => s.isMobileNavOpen);
  const setOpen = useUiStore((s) => s.setMobileNavOpen);
  const pathname = usePathname();

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b border-border">
          <SheetTitle>Crazydou</SheetTitle>
        </SheetHeader>
        <nav className="flex-1 overflow-y-auto px-2 py-2">
          {NAV_SECTIONS.map((section) => (
            <div key={section.label} className="mb-3">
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
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-2.5 rounded-md px-2 py-2 text-sm",
                          active
                            ? "bg-accent-purple/12 font-medium text-foreground"
                            : "text-foreground/75 hover:bg-surface-hover hover:text-foreground",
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
      </SheetContent>
    </Sheet>
  );
}

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-14 items-center justify-around border-t border-border bg-surface-raised/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_-18px_rgba(15,23,42,0.35)] lg:hidden">
      {MOBILE_NAV_ITEMS.map((item) => (
        <MobileNavLink key={item.href} item={item} active={pathname === item.href || pathname?.startsWith(`${item.href}/`)} />
      ))}
    </nav>
  );
}

function MobileNavLink({
  item,
  active,
}: {
  item: (typeof MOBILE_NAV_ITEMS)[number];
  active: boolean;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "flex min-w-11 flex-col items-center justify-center gap-0.5 text-[11px]",
        active ? "text-accent-purple" : "text-foreground/75",
      )}
    >
      <Icon className="size-5" />
      {item.label}
    </Link>
  );
}
