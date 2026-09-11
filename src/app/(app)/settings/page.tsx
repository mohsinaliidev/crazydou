import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <ComingSoonPage
      title="Settings"
      description="Profile, workspace, members, roles, appearance, notifications, security, connections, models, API, and billing — separate from Admin."
    />
  );
}
