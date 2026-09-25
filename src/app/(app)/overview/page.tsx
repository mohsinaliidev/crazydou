import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { Overview } from "@/features/overview/components/overview";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return <Overview userName={session.user.name ?? session.user.email ?? "there"} />;
}
