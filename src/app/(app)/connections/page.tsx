import type { Metadata } from "next";
import { ConnectionsManager } from "@/features/connections/components/connections-manager";

export const metadata: Metadata = { title: "Connections" };

export default function ConnectionsPage() {
  return <ConnectionsManager />;
}
