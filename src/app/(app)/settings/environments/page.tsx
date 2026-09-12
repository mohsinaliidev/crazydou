import type { Metadata } from "next";
import { EnvironmentsManager } from "@/features/environments/components/environments-manager";

export const metadata: Metadata = { title: "Environment Settings" };

export default function SettingsEnvironmentsPage() {
  return <EnvironmentsManager />;
}
