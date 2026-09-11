import type { Metadata } from "next";
import { ComingSoonPage } from "@/components/shared/coming-soon";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return (
    <ComingSoonPage
      title="Team"
      description="Members, roles (Owner, Admin, Developer, Editor, Operator, Viewer), pending invitations, and activity."
    />
  );
}
