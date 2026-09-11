"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ApprovalItem {
  id: string;
  title: string;
  workflow: string;
}

const INITIAL: ApprovalItem[] = [
  { id: "a1", title: "Campaign Creative", workflow: "Meta Ads Optimizer" },
  { id: "a2", title: "Article Draft", workflow: "SEO Content Engine" },
  { id: "a3", title: "China Localization", workflow: "China Social Publisher" },
];

export function ApprovalQueue() {
  const [items, setItems] = useState(INITIAL);

  function resolve(id: string, decision: "approved" | "rejected") {
    const item = items.find((i) => i.id === id);
    setItems((current) => current.filter((i) => i.id !== id));
    if (item) toast.success(`${item.title} ${decision}`);
  }

  return (
    <section className="rounded-lg border border-border bg-surface">
      <header className="flex items-center justify-between border-b border-border px-4 py-2.5">
        <h2 className="text-sm font-medium">Approval queue</h2>
        <span className="text-xs text-muted-foreground">{items.length}</span>
      </header>
      <div className="divide-y divide-border">
        {items.length === 0 && (
          <p className="px-4 py-6 text-center text-xs text-muted-foreground">Nothing waiting on you.</p>
        )}
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{item.title}</p>
              <p className="truncate text-xs text-muted-foreground">{item.workflow}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Button size="icon-sm" variant="outline" aria-label="Approve" onClick={() => resolve(item.id, "approved")}>
                <Check className="size-3.5 text-success" />
              </Button>
              <Button size="icon-sm" variant="outline" aria-label="Reject" onClick={() => resolve(item.id, "rejected")}>
                <X className="size-3.5 text-danger" />
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
