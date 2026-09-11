import type { Metadata } from "next";
import { AutomationsList } from "@/features/workflows/components/automations-list";

export const metadata: Metadata = { title: "Automations" };

export default function AutomationsPage() {
  return <AutomationsList />;
}
