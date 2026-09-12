"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Boxes, LayoutGrid, List, Loader2, Plus, Search } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AutomationsActivityView } from "@/features/workflows/components/automations-activity-view";
import { AutomationsGridView } from "@/features/workflows/components/automations-grid-view";
import { useCreateWorkflow, useWorkflows } from "@/features/workflows/api/hooks";
import type { WorkflowStatus } from "@/types";

const STATUS_TONE: Record<WorkflowStatus, "success" | "neutral" | "warning"> = {
  active: "success",
  draft: "neutral",
  inactive: "neutral",
  archived: "warning",
};

export function AutomationsList() {
  const { data, isLoading } = useWorkflows();
  const createWorkflow = useCreateWorkflow();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string>("all");

  async function handleCreate() {
    const workflow = await createWorkflow.mutateAsync(undefined);
    router.push(`/automations/${workflow.id}`);
  }

  const filtered = useMemo(() => {
    return (data ?? []).filter((workflow) => {
      const matchesSearch = workflow.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = status === "all" || workflow.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [data, search, status]);

  return (
    <div>
      <PageHeader
        title="Automations"
        description="Workflows that combine triggers, actions, and AI agents."
        actions={
          <Button
            size="sm"
            className="gap-1.5"
            onClick={handleCreate}
            disabled={createWorkflow.isPending}
          >
            {createWorkflow.isPending ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Plus className="size-3.5" />
            )}
            New Automation
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full max-w-xs">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search automations…"
              className="pl-8"
            />
          </div>
          <Select value={status} onValueChange={(value) => setStatus(value ?? "all")}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </PageHeader>

      <div className="px-4 py-4 sm:px-6">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title="No automations found"
            description="Try a different search, or create a new automation to get started."
          />
        ) : (
          <Tabs defaultValue="grid">
            <TabsList className="mb-3">
              <TabsTrigger value="grid" className="gap-1.5">
                <LayoutGrid className="size-3.5" /> Grid
              </TabsTrigger>
              <TabsTrigger value="list" className="gap-1.5">
                <List className="size-3.5" /> List
              </TabsTrigger>
              <TabsTrigger value="activity" className="gap-1.5">
                Activity
              </TabsTrigger>
            </TabsList>

            <TabsContent value="grid">
              <AutomationsGridView workflows={filtered} />
            </TabsContent>

            <TabsContent value="list">
              <div className="overflow-hidden rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Folder</TableHead>
                      <TableHead>Nodes</TableHead>
                      <TableHead>Owner</TableHead>
                      <TableHead>Last run</TableHead>
                      <TableHead>Updated</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((workflow) => (
                      <TableRow key={workflow.id} className="cursor-pointer">
                        <TableCell className="font-medium">
                          <Link href={`/automations/${workflow.id}`} className="hover:underline">
                            {workflow.name}
                          </Link>
                          <p className="mt-0.5 line-clamp-1 text-xs font-normal text-muted-foreground">
                            {workflow.description}
                          </p>
                        </TableCell>
                        <TableCell>
                          <StatusBadge label={workflow.status} tone={STATUS_TONE[workflow.status]} />
                        </TableCell>
                        <TableCell className="text-muted-foreground">{workflow.folder}</TableCell>
                        <TableCell className="text-muted-foreground">{workflow.nodeCount}</TableCell>
                        <TableCell className="text-muted-foreground">{workflow.owner}</TableCell>
                        <TableCell className="text-muted-foreground">
                          {workflow.lastRunStatus ?? "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(workflow.updatedAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="activity">
              <AutomationsActivityView workflows={filtered} />
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
