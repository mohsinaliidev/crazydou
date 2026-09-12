import type { Metadata } from "next";
import { TeamManagement } from "@/features/team/components/team-management";

export const metadata: Metadata = { title: "Team" };

export default function TeamPage() {
  return <TeamManagement />;
}
