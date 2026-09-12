import type { Metadata } from "next";
import { MarketingWorkbench } from "@/features/marketing/components/marketing-workbench";

export const metadata: Metadata = { title: "Content Calendar" };

export default function ContentCalendarPage() {
  return <MarketingWorkbench view="calendar" />;
}
