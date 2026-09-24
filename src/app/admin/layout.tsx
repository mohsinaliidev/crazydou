import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { AdminTopbar } from "@/components/layout/admin-topbar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Deliberately separate from src/app/(app) — admin never shares the user
 * shell, sidebar, or Crazydou AI drawer. See skills/ux-information-architecture/SKILL.md.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar />
        <main className="flex-1 overflow-y-auto bg-background">{children}</main>
      </div>
    </div>
  );
}
