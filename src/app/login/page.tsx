import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "@/features/auth/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <section className="w-full max-w-sm rounded-xl border border-border bg-surface p-5 shadow-sm">
        <div className="mb-5">
          <p className="text-xs font-medium tracking-wide text-accent-purple uppercase">Crazydou</p>
          <h1 className="mt-1 text-xl font-semibold tracking-tight">Sign in to your workspace</h1>
          <p className="mt-1 text-sm text-foreground/70">Use the Phase 1 backend account or your own workspace credentials.</p>
        </div>
        <AuthForm mode="login" />
        <p className="mt-4 text-center text-sm text-foreground/70">
          New to Crazydou?{" "}
          <Link href="/signup" className="font-medium text-accent-purple hover:underline">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}