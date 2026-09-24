"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth.service";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);
    const formData = new FormData(event.currentTarget);

    try {
      if (mode === "signup") {
        await authService.register({
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
          organizationName: String(formData.get("organizationName") ?? "") || undefined,
        });
      } else {
        await authService.login({
          email: String(formData.get("email") ?? ""),
          password: String(formData.get("password") ?? ""),
        });
      }
      router.push("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  const isSignup = mode === "signup";

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {isSignup ? (
        <>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-foreground/75">Name</span>
            <Input name="name" autoComplete="name" required placeholder="Abdullah Azam" />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-foreground/75">Workspace</span>
            <Input name="organizationName" autoComplete="organization" placeholder="Crazydou Workspace" />
          </label>
        </>
      ) : null}

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-foreground/75">Email</span>
        <Input name="email" type="email" autoComplete="email" required placeholder="owner@crazydou.local" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-foreground/75">Password</span>
        <Input name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"} required placeholder="Crazydou123!" />
      </label>

      {error ? (
        <div className="flex items-start gap-2 rounded-lg border border-danger/25 bg-danger/10 px-3 py-2 text-sm text-danger">
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <p>{error}</p>
        </div>
      ) : null}

      <Button type="submit" className="w-full gap-2" disabled={isSubmitting}>
        {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
        {isSignup ? "Create workspace" : "Sign in"}
      </Button>
    </form>
  );
}
