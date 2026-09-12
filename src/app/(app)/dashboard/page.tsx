import type { Metadata } from "next";
import { DashboardComposer } from "@/features/dashboard/components/dashboard-composer";
import { DashboardHero } from "@/features/dashboard/components/dashboard-hero";
import { WidgetGrid } from "@/features/dashboard/components/widget-grid";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <DashboardHero name="Abdullah" />

      <DashboardComposer />

      <WidgetGrid />
    </div>
  );
}
