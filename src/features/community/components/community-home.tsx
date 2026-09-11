"use client";

import { useMemo, useState } from "react";
import { Bot, Search, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Input } from "@/components/ui/input";
import { WORKFLOWS } from "@/lib/mock/workflows";
import { AGENTS } from "@/lib/mock/agents";
import { TemplateCard } from "./template-card";

const CATEGORY_ORDER = ["SEO", "Marketing", "Media", "China", "Developer"];

export function CommunityHome() {
  const [search, setSearch] = useState("");

  const filtered = useMemo(
    () => WORKFLOWS.filter((w) => w.name.toLowerCase().includes(search.toLowerCase())),
    [search],
  );

  const byCategory = useMemo(() => {
    const groups = new Map<string, typeof WORKFLOWS>();
    for (const workflow of filtered) {
      const list = groups.get(workflow.folder) ?? [];
      list.push(workflow);
      groups.set(workflow.folder, list);
    }
    return groups;
  }, [filtered]);

  return (
    <div>
      <PageHeader
        title="Community"
        description="Crazydou's template and agent marketplace — every template is a real, working automation."
      >
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search templates and agents…"
            className="pl-8"
          />
        </div>
      </PageHeader>

      <div className="space-y-8 p-4 sm:p-6">
        <section>
          <SectionHeading icon={Sparkles} title="Featured" />
          <div className="flex gap-4 overflow-x-auto pb-2">
            {filtered.slice(0, 3).map((workflow) => (
              <TemplateCard key={workflow.id} workflow={workflow} />
            ))}
          </div>
        </section>

        <section>
          <SectionHeading icon={Bot} title="Popular agents" />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {AGENTS.slice(0, 6).map((agent) => (
              <div key={agent.id} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">{agent.name}</p>
                  <StatusBadge label="Official Crazydou" tone="purple" />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{agent.role}</p>
              </div>
            ))}
          </div>
        </section>

        {CATEGORY_ORDER.filter((category) => byCategory.has(category)).map((category) => (
          <section key={category}>
            <SectionHeading title={`${category} templates`} />
            <div className="flex gap-4 overflow-x-auto pb-2">
              {byCategory.get(category)!.map((workflow) => (
                <TemplateCard key={workflow.id} workflow={workflow} />
              ))}
            </div>
          </section>
        ))}

        {filtered.length === 0 && (
          <p className="py-12 text-center text-sm text-muted-foreground">No templates match “{search}”.</p>
        )}
      </div>
    </div>
  );
}

function SectionHeading({ icon: Icon, title }: { icon?: typeof Sparkles; title: string }) {
  return (
    <div className="mb-3 flex items-center gap-2">
      {Icon && <Icon className="size-4 text-accent-purple" />}
      <h2 className="text-sm font-semibold">{title}</h2>
    </div>
  );
}
