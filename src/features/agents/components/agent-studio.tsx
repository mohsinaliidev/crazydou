"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bot, Loader2, Save, Send, Sparkles, User, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/page-header";
import { useAgent, useModels, useSendAgentTestMessage, useUpdateAgent } from "@/features/agents/api/hooks";
import type { Agent } from "@/types";

interface ChatMessage {
  id: string;
  role: "user" | "agent";
  text: string;
}

function TagField({ label, values, onChange, placeholder }: {
  label: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  function commit() {
    const trimmed = draft.trim();
    if (!trimmed || values.includes(trimmed)) return;
    onChange([...values, trimmed]);
    setDraft("");
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    }
  }

  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-muted-foreground">{label}</p>
      <div className="mb-1.5 flex flex-wrap gap-1">
        {values.length === 0 && <p className="text-xs text-muted-foreground">None yet</p>}
        {values.map((value) => (
          <Badge key={value} variant="secondary" className="gap-1">
            {value}
            <button type="button" onClick={() => onChange(values.filter((v) => v !== value))} aria-label={`Remove ${value}`}>
              <X className="size-2.5" />
            </button>
          </Badge>
        ))}
      </div>
      <Input
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={commit}
        placeholder={placeholder}
        className="h-7 text-xs"
      />
    </div>
  );
}

function AgentSettingsPanel({ agent, onChange, onSave, saving }: {
  agent: Agent;
  onChange: (next: Agent) => void;
  onSave: () => void;
  saving: boolean;
}) {
  const { data: models } = useModels();

  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto border-r border-border p-4">
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Name</p>
        <Input value={agent.name} onChange={(event) => onChange({ ...agent, name: event.target.value })} />
      </div>
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Role</p>
        <Input value={agent.role} onChange={(event) => onChange({ ...agent, role: event.target.value })} />
      </div>
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Model</p>
        <Select value={agent.primaryModel} onValueChange={(value) => value && onChange({ ...agent, primaryModel: value })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(models ?? []).map((model) => (
              <SelectItem key={model.id} value={model.id}>
                {model.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">Temperature</p>
          <span className="text-xs text-muted-foreground">{agent.temperature.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.1}
          value={agent.temperature}
          onChange={(event) => onChange({ ...agent, temperature: Number(event.target.value) })}
          className="w-full accent-accent-purple"
        />
      </div>
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Instructions</p>
        <Textarea
          value={agent.systemInstructions}
          onChange={(event) => onChange({ ...agent, systemInstructions: event.target.value })}
          rows={5}
        />
      </div>
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Memory</p>
        <Select value={agent.memory} onValueChange={(value) => value && onChange({ ...agent, memory: value as Agent["memory"] })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">None</SelectItem>
            <SelectItem value="session">Session</SelectItem>
            <SelectItem value="project">Project</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <TagField label="Knowledge" values={agent.knowledge} onChange={(knowledge) => onChange({ ...agent, knowledge })} placeholder="Add a knowledge source…" />

      <Button onClick={onSave} disabled={saving} className="mt-auto gap-1.5">
        {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
        Save agent
      </Button>
    </div>
  );
}

function AgentChatPanel({ agent }: { agent: Agent }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const sendMessage = useSendAgentTestMessage(agent.id);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    const userMessage: ChatMessage = { id: `msg-${Date.now()}-user`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setDraft("");
    const result = await sendMessage.mutateAsync(trimmed);
    setMessages((prev) => [...prev, { id: `msg-${Date.now()}-agent`, role: "agent", text: result.reply }]);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && (
          <p className="text-center text-xs text-muted-foreground">
            Send a test message to see how {agent.name} responds with the current settings.
          </p>
        )}
        {messages.map((message) => (
          <div key={message.id} className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
            {message.role === "agent" && (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-accent-purple/15 text-accent-purple">
                <Bot className="size-3" />
              </span>
            )}
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                message.role === "user" ? "bg-accent-purple text-white" : "bg-surface-raised text-foreground"
              }`}
            >
              {message.text}
            </div>
            {message.role === "user" && (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <User className="size-3" />
              </span>
            )}
          </div>
        ))}
        {sendMessage.isPending && (
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="size-3 animate-spin" /> {agent.name} is thinking…
          </div>
        )}
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-border p-3">
        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={`Message ${agent.name}…`}
          className="flex-1"
        />
        <Button type="submit" size="icon-sm" disabled={sendMessage.isPending || !draft.trim()} aria-label="Send">
          <Send className="size-3.5" />
        </Button>
      </form>
    </div>
  );
}

function AgentToolsPanel({ agent, onChange }: { agent: Agent; onChange: (next: Agent) => void }) {
  return (
    <div className="flex h-full flex-col gap-4 overflow-y-auto border-l border-border p-4">
      <TagField label="Tools" values={agent.tools} onChange={(tools) => onChange({ ...agent, tools })} placeholder="Add a tool id…" />
      <div>
        <p className="mb-1.5 text-xs font-medium text-muted-foreground">Fallback model</p>
        <Input
          value={agent.fallbackModel ?? ""}
          onChange={(event) => onChange({ ...agent, fallbackModel: event.target.value || undefined })}
          placeholder="Optional fallback model id"
        />
      </div>
      <div className="rounded-md border border-border bg-background p-2.5 text-xs text-muted-foreground">
        <p className="mb-1 flex items-center gap-1.5 font-medium text-foreground">
          <Sparkles className="size-3" /> Memory
        </p>
        This agent retains {agent.memory === "none" ? "no context between runs" : `context for the current ${agent.memory}`}.
      </div>
    </div>
  );
}

/**
 * Owns the editable draft copy of `agent`. Keyed by agent id from the
 * parent so navigating to a different agent remounts this with a fresh
 * `useState` initializer instead of mirroring a prop via an effect.
 */
function AgentStudioForm({ agent }: { agent: Agent }) {
  const [draftAgent, setDraftAgent] = useState(agent);
  const updateAgent = useUpdateAgent();

  async function handleSave() {
    await updateAgent.mutateAsync(draftAgent);
    toast.success("Agent saved");
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader title={draftAgent.name} description={draftAgent.description || "Configure, test, and equip this agent."} />
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[280px_1fr_260px]">
        <AgentSettingsPanel agent={draftAgent} onChange={setDraftAgent} onSave={handleSave} saving={updateAgent.isPending} />
        <AgentChatPanel agent={draftAgent} />
        <AgentToolsPanel agent={draftAgent} onChange={setDraftAgent} />
      </div>
    </div>
  );
}

export function AgentStudio({ agentId }: { agentId: string }) {
  const { data, isLoading } = useAgent(agentId);
  const router = useRouter();

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Agent not found.{" "}
        <button type="button" className="underline" onClick={() => router.push("/agents")}>
          Back to agents
        </button>
      </div>
    );
  }

  return <AgentStudioForm key={data.id} agent={data} />;
}
