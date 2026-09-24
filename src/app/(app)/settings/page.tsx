import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { SignOutButton } from "@/components/layout/sign-out-button";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <div>
      <PageHeader title="Settings" description="Your account." />
      <div className="max-w-md space-y-4 p-4 sm:p-6">
        <div className="rounded-lg border border-border bg-surface p-4">
          <p className="text-xs text-muted-foreground">Signed in as</p>
          <p className="text-sm font-medium">{session.user.name ?? session.user.email}</p>
          {session.user.name && (
            <p className="text-xs text-muted-foreground">{session.user.email}</p>
          )}
        </div>
        <SignOutButton />
      </div>
    </div>
  );
}
