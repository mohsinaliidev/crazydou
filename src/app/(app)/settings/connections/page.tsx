import type { Metadata } from "next";
import { ConnectionsManager } from "@/features/connections/components/connections-manager";

export const metadata: Metadata = { title: "Connection Settings" };

export default function SettingsConnectionsPage() {
  return <ConnectionsManager />;
}
