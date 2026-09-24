import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/status-badge";

export function AdminTopbar() {
  return (
    <header className="flex h-12 items-center gap-2 border-b border-border bg-surface-raised/95 px-3 shadow-sm shadow-slate-950/[0.03] sm:px-4">
      <Button variant="ghost" size="sm" className="gap-1.5" nativeButton={false} render={<Link href="/dashboard" />}>
        <ArrowLeft className="size-3.5" /> Exit admin
      </Button>
      <StatusBadge label="Admin mode" tone="danger" className="ml-1" />
      <div className="ml-auto flex items-center gap-2">
        <Avatar size="sm">
          <AvatarFallback>AA</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
