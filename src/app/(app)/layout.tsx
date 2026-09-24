import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AiDrawer } from "@/components/layout/ai-drawer";
import { CommandPalette } from "@/components/layout/command-palette";
import { MobileBottomNav, MobileNavSheet } from "@/components/layout/mobile-nav";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto bg-background pb-14 lg:pb-0">{children}</main>
      </div>
      <MobileBottomNav />
      <MobileNavSheet />
      <CommandPalette />
      <AiDrawer />
    </div>
  );
}
