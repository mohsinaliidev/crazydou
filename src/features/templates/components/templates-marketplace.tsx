"use client";

import { useMemo, useState } from "react";
import { LayoutGrid, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { MarketplaceTemplateCard } from "@/features/templates/components/marketplace-template-card";
import { useTemplates } from "@/features/templates/api/hooks";
import type { TemplateCategory } from "@/types";

const CATEGORIES: { id: TemplateCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "marketing", label: "Marketing" },
  { id: "seo", label: "SEO" },
  { id: "sales", label: "Sales" },
  { id: "support", label: "Customer Support" },
  { id: "development", label: "Development" },
  { id: "ecommerce", label: "E-commerce" },
  { id: "operations", label: "Operations" },
];

export function TemplatesMarketplace() {
  const { data, isLoading } = useTemplates();
  const [category, setCategory] = useState<TemplateCategory | "all">("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    return (data ?? []).filter((template) => {
      const matchesCategory = category === "all" || template.category === category;
      const matchesSearch = template.name.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [data, category, search]);

  return (
    <div>
      <PageHeader title="Templates" description="Ready-made automations you can install in one click.">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search templates…"
            className="pl-8"
          />
        </div>
      </PageHeader>

      <div className="flex flex-wrap gap-1.5 border-b border-border px-4 py-3 sm:px-6">
        {CATEGORIES.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => setCategory(option.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs transition-colors duration-[var(--duration-fast)]",
              category === option.id
                ? "border-accent-purple/40 bg-accent-purple/10 text-accent-purple"
                : "border-border text-muted-foreground hover:text-foreground",
            )}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="p-4 sm:p-6">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-56 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState icon={LayoutGrid} title="No templates found" description="Try a different category or search." />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((template) => (
              <MarketplaceTemplateCard key={template.id} template={template} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
