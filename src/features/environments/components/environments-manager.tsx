"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Eye, EyeOff, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shared/page-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  useDeleteEnvironmentVariable,
  useEnvironments,
  useUpsertEnvironmentVariable,
} from "@/features/environments/api/hooks";
import type { EnvironmentRecord } from "@/types";

function SecretValue({ value }: { value: string }) {
  const [revealed, setRevealed] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setRevealed((prev) => !prev)}
      className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
    >
      {revealed ? value : "••••••••••••"}
      {revealed ? <EyeOff className="size-3" /> : <Eye className="size-3" />}
    </button>
  );
}

function AddVariableForm({ envId }: { envId: string }) {
  const [key, setKey] = useState("");
  const [value, setValue] = useState("");
  const [secret, setSecret] = useState(true);
  const upsertVariable = useUpsertEnvironmentVariable();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!key.trim() || !value.trim()) return;
    await upsertVariable.mutateAsync({ envId, variable: { key: key.trim(), value: value.trim(), secret } });
    toast.success(`Saved ${key.trim()}`);
    setKey("");
    setValue("");
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-2 border-t border-border p-3">
      <Input placeholder="KEY" value={key} onChange={(event) => setKey(event.target.value)} className="w-40 font-mono text-xs" />
      <Input placeholder="value" value={value} onChange={(event) => setValue(event.target.value)} className="flex-1 min-w-40" />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setSecret((prev) => !prev)}
        className="gap-1.5"
      >
        {secret ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
        {secret ? "Secret" : "Plain"}
      </Button>
      <Button type="submit" size="sm" className="gap-1.5" disabled={upsertVariable.isPending}>
        {upsertVariable.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
        Add
      </Button>
    </form>
  );
}

function EnvironmentPanel({ environment }: { environment: EnvironmentRecord }) {
  const deleteVariable = useDeleteEnvironmentVariable();

  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Key</TableHead>
            <TableHead>Value</TableHead>
            <TableHead className="w-10" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {environment.variables.map((variable) => (
            <TableRow key={variable.key}>
              <TableCell className="font-mono text-xs font-medium">{variable.key}</TableCell>
              <TableCell>
                {variable.secret ? <SecretValue value={variable.value} /> : <span className="text-xs">{variable.value}</span>}
              </TableCell>
              <TableCell>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Delete ${variable.key}`}
                  onClick={() => deleteVariable.mutate({ envId: environment.id, key: variable.key })}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {environment.variables.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-xs text-muted-foreground">
                No variables in this environment yet.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <AddVariableForm envId={environment.id} />
    </div>
  );
}

export function EnvironmentsManager() {
  const { data, isLoading } = useEnvironments();

  return (
    <div>
      <PageHeader
        title="Environments"
        description="Separate variables and secrets for development, testing, and production."
      />
      <div className="p-4 sm:p-6">
        {isLoading || !data ? (
          <Skeleton className="h-64 w-full" />
        ) : (
          <Tabs defaultValue={data[0]?.id}>
            <TabsList className="mb-3">
              {data.map((env) => (
                <TabsTrigger key={env.id} value={env.id}>
                  {env.label}
                </TabsTrigger>
              ))}
            </TabsList>
            {data.map((env) => (
              <TabsContent key={env.id} value={env.id}>
                <EnvironmentPanel environment={env} />
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </div>
  );
}
