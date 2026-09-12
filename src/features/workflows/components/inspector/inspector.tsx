"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle, Loader2, PanelRightClose, Settings2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getNodeDefinition } from "@/lib/mock/node-definitions";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import type { ExecutionStatus, InspectorTabId, WorkflowNodeRecord } from "@/types";
import { FieldEditor } from "./field-editor";

interface InspectorProps {
  node: WorkflowNodeRecord | undefined;
  onChangeLabel: (label: string) => void;
  onChangeField: (fieldId: string, value: string | number | boolean | string[]) => void;
}

export function Inspector({ node, onChangeLabel, onChangeField }: InspectorProps) {
  const toggleInspector = useWorkflowEditorStore((s) => s.toggleInspector);
  const status = useWorkflowEditorStore((s) => (node ? s.executionStatuses[node.id] : undefined));
  const output = useWorkflowEditorStore((s) => (node ? s.nodeOutputs[node.id] : undefined));
  const definition = node ? getNodeDefinition(node.data.definitionId) : undefined;

  if (!node || !definition) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 border-l border-border bg-surface p-6 text-center">
        <Settings2 className="size-6 text-muted-foreground" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">Select a node to configure it.</p>
      </div>
    );
  }

  const baseTabs = definition.inspectorTabs ?? [{ id: "general" as InspectorTabId, label: "General" }];
  const withOutput = baseTabs.some((t) => t.id === "output")
    ? baseTabs
    : [...baseTabs, { id: "output" as InspectorTabId, label: "Output" }];
  const tabs = [
    ...withOutput,
    { id: "logs" as InspectorTabId, label: "Logs" },
    { id: "explanation" as InspectorTabId, label: "AI Explanation" },
  ];

  const fieldsByTab = new Map<InspectorTabId, typeof definition.fields>();
  for (const field of definition.fields) {
    const tabId = field.tab ?? "general";
    fieldsByTab.set(tabId, [...(fieldsByTab.get(tabId) ?? []), field]);
  }

  return (
    <div className="flex h-full flex-col border-l border-border bg-surface">
      <div className="flex items-center gap-2 border-b border-border px-3 py-2">
        <Button variant="ghost" size="icon-sm" onClick={toggleInspector} aria-label="Collapse inspector">
          <PanelRightClose className="size-3.5" />
        </Button>
        <Input
          value={node.data.label}
          onChange={(event) => onChangeLabel(event.target.value)}
          className="h-7 flex-1 border-none bg-transparent px-0 text-sm font-medium shadow-none focus-visible:ring-0"
        />
        {status === "error" && <AlertTriangle className="size-3.5 shrink-0 text-danger" aria-label="Error" />}
      </div>

      {status === "error" && <NodeErrorPanel />}

      <Tabs defaultValue={tabs[0]?.id} className="flex min-h-0 flex-1 flex-col">
        <TabsList className="mx-2 mt-2 flex-wrap justify-start gap-1 bg-transparent p-0">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="text-xs">
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((tab) =>
          tab.id === "output" ? (
            <TabsContent key={tab.id} value={tab.id} className="flex-1 overflow-y-auto p-3">
              <OutputPanel output={output} isRunning={status === "running" || status === "queued"} />
            </TabsContent>
          ) : tab.id === "logs" ? (
            <TabsContent key={tab.id} value={tab.id} className="flex-1 overflow-y-auto p-3">
              <LogsPanel nodeId={node.id} status={status} hasOutput={output !== undefined} />
            </TabsContent>
          ) : tab.id === "explanation" ? (
            <TabsContent key={tab.id} value={tab.id} className="flex-1 overflow-y-auto p-3">
              <ExplanationPanel definitionName={definition.name} description={definition.description} category={definition.category} />
            </TabsContent>
          ) : (
            <TabsContent key={tab.id} value={tab.id} className="flex-1 space-y-4 overflow-y-auto p-3">
              {(fieldsByTab.get(tab.id) ?? []).map((field) => (
                <FieldEditor
                  key={field.id}
                  field={field}
                  value={node.data.values[field.id]}
                  onChange={(value) => onChangeField(field.id, value)}
                />
              ))}
              {(fieldsByTab.get(tab.id) ?? []).length === 0 && (
                <p className="text-xs text-muted-foreground">Nothing to configure here.</p>
              )}
              {tab.id === "general" && definition.credentialRequirements?.length ? (
                <div className="rounded-md border border-border bg-background p-2.5 text-xs text-muted-foreground">
                  Requires: {definition.credentialRequirements.map((c) => c.label).join(", ")}
                </div>
              ) : null}
            </TabsContent>
          ),
        )}
      </Tabs>
    </div>
  );
}

function OutputPanel({ output, isRunning }: { output: unknown; isRunning: boolean }) {
  if (isRunning) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3 animate-spin" /> Waiting for this step to finish…
      </p>
    );
  }
  if (output === undefined) {
    return <p className="text-xs text-muted-foreground">No output yet — run the workflow to see this node&apos;s output.</p>;
  }
  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-background p-2.5 font-mono text-[11px] leading-relaxed">
      {JSON.stringify(output, null, 2)}
    </pre>
  );
}

function LogsPanel({
  nodeId,
  status,
  hasOutput,
}: {
  nodeId: string;
  status: ExecutionStatus | undefined;
  hasOutput: boolean;
}) {
  const lines: string[] = [`[${nodeId}] status: ${status ?? "idle"}`];
  if (status === "running" || status === "queued") lines.push("Waiting for this step to finish…");
  if (status === "success") lines.push(hasOutput ? "Completed and produced output." : "Completed with no output.");
  if (status === "error") lines.push("Failed — see the error banner above for details.");
  if (!status || status === "idle") lines.push("No execution yet — run the workflow to generate logs.");

  return (
    <pre className="overflow-x-auto rounded-md border border-border bg-background p-2.5 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
      {lines.join("\n")}
    </pre>
  );
}

function ExplanationPanel({
  definitionName,
  description,
  category,
}: {
  definitionName: string;
  description: string;
  category: string;
}) {
  return (
    <div className="space-y-2 rounded-md border border-accent-purple/20 bg-accent-purple/5 p-3 text-xs">
      <p className="flex items-center gap-1.5 font-medium text-accent-purple">
        <Sparkles className="size-3" /> Crazydou AI
      </p>
      <p className="text-foreground">
        This is a <span className="font-medium">{category}</span> step called &quot;{definitionName}&quot;. {description}
      </p>
    </div>
  );
}

function NodeErrorPanel() {
  const [asking, setAsking] = useState(false);

  async function handleAskCrazydou() {
    setAsking(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setAsking(false);
    toast.info("Crazydou AI: this step is missing a required connection — check the Setup tab and reconnect the credential.");
  }

  return (
    <div className="mx-3 mt-2 space-y-2 rounded-md border border-danger/30 bg-danger/5 p-2.5 text-xs">
      <p className="font-medium text-danger">Step failed</p>
      <p className="text-muted-foreground">
        Simulated failure — in Phase 1/2 this does not reach a real provider. See Setup for likely causes
        (missing credential, invalid field).
      </p>
      <Button size="sm" variant="outline" className="gap-1.5" onClick={handleAskCrazydou} disabled={asking}>
        {asking ? <Loader2 className="size-3 animate-spin" /> : <Sparkles className="size-3" />}
        Fix with Crazydou
      </Button>
    </div>
  );
}
