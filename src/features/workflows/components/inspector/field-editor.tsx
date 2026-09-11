"use client";

import { useRef, useState } from "react";
import { Braces, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { AGENTS } from "@/lib/mock/agents";
import { MODELS } from "@/lib/mock/models";
import { cn } from "@/lib/utils";
import type { FieldDefinition } from "@/types";

/** Mock variable browser data — see skills/workflow-editor/SKILL.md §Reference grounding. */
const VARIABLE_GROUPS: { heading: string; tokens: { token: string; sample: string }[] }[] = [
  {
    heading: "Trigger",
    tokens: [
      { token: "{{ steps.trigger.data }}", sample: "{ email: \"lead@example.com\" }" },
      { token: "{{ steps.trigger.timestamp }}", sample: "2026-09-11T09:00:00Z" },
    ],
  },
  {
    heading: "Previous Steps",
    tokens: [
      { token: "{{ steps.keyword_research.output }}", sample: "[ { keyword, volume } ]" },
      { token: "{{ steps.previous.output }}", sample: "last step's output" },
    ],
  },
  {
    heading: "Workflow",
    tokens: [{ token: "{{ workflow.name }}", sample: "SEO Content Engine" }],
  },
  {
    heading: "Project / Workspace",
    tokens: [
      { token: "{{ project.name }}", sample: "Crazydou Workspace" },
      { token: "{{ workspace.id }}", sample: "ws-1" },
    ],
  },
  {
    heading: "Environment / Secrets",
    tokens: [
      { token: "{{ env.SITE_URL }}", sample: "https://example.com" },
      { token: "{{ secrets.API_KEY }}", sample: "•••••• (never shown)" },
    ],
  },
  {
    heading: "AI",
    tokens: [{ token: "{{ ai.suggestion }}", sample: "generated at run time" }],
  },
];

type FieldValue = string | number | boolean | string[];

function optionsFor(field: FieldDefinition) {
  if (field.id === "agentId") return AGENTS.map((agent) => ({ value: agent.id, label: agent.name }));
  if (field.id === "model") return MODELS.map((model) => ({ value: model.id, label: model.name }));
  return field.options ?? [];
}

export function FieldEditor({
  field,
  value,
  onChange,
}: {
  field: FieldDefinition;
  value: FieldValue | undefined;
  onChange: (value: FieldValue) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1 text-xs font-medium">
        {field.label}
        {field.required && <span className="text-danger">*</span>}
      </label>
      {field.description && <p className="text-[11px] text-muted-foreground">{field.description}</p>}
      <FieldControl field={field} value={value} onChange={onChange} />
    </div>
  );
}

function FieldControl({
  field,
  value,
  onChange,
}: {
  field: FieldDefinition;
  value: FieldValue | undefined;
  onChange: (value: FieldValue) => void;
}) {
  switch (field.type) {
    case "textarea":
      return (
        <Textarea
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className="min-h-20 text-sm"
        />
      );
    case "number":
      return (
        <Input
          type="number"
          value={typeof value === "number" ? value : ""}
          onChange={(event) => onChange(Number(event.target.value))}
          placeholder={field.placeholder}
          className="h-8 text-sm"
        />
      );
    case "switch":
      return <Switch checked={Boolean(value)} onCheckedChange={(checked) => onChange(checked)} />;
    case "select":
    case "combobox": {
      const options = optionsFor(field);
      return (
        <Select
          value={typeof value === "string" ? value : undefined}
          onValueChange={(next) => onChange(next ?? "")}
        >
          <SelectTrigger className="h-8 w-full text-sm">
            <SelectValue placeholder={field.placeholder ?? "Select…"} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }
    case "tags": {
      const tags = Array.isArray(value) ? value : [];
      return (
        <div className="flex flex-wrap gap-1">
          {tags.length === 0 && <p className="text-xs text-muted-foreground">None</p>}
          {tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="gap-1">
              {tag}
              <button
                type="button"
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                aria-label={`Remove ${tag}`}
              >
                <X className="size-2.5" />
              </button>
            </Badge>
          ))}
        </div>
      );
    }
    case "expression":
      return (
        <ExpressionField
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          placeholder={field.placeholder}
        />
      );
    case "text":
    default:
      return (
        <Input
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder={field.placeholder}
          className="h-8 text-sm"
        />
      );
  }
}

/**
 * Value or {{ expression }} — click the variable-browser icon to insert a
 * token at the cursor. See skills/workflow-editor/SKILL.md.
 */
function ExpressionField({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const isExpression = value.includes("{{");

  function insertToken(token: string) {
    const el = inputRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = `${value.slice(0, start)}${token}${value.slice(end)}`;
    onChange(next);
    setOpen(false);
  }

  return (
    <div className="flex items-center gap-1.5">
      <Input
        ref={inputRef}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? "Value or {{ expression }}"}
        className={cn("h-8 flex-1 text-sm", isExpression && "font-mono text-accent-purple")}
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<Button variant="outline" size="icon-sm" aria-label="Insert variable" />}
        >
          <Braces className="size-3.5" />
        </PopoverTrigger>
        <PopoverContent className="w-72 p-0" align="end">
          <Command>
            <CommandInput placeholder="Search variables…" />
            <CommandList>
              <CommandEmpty>No variables found.</CommandEmpty>
              {VARIABLE_GROUPS.map((group) => (
                <CommandGroup key={group.heading} heading={group.heading}>
                  {group.tokens.map((item) => (
                    <CommandItem key={item.token} onSelect={() => insertToken(item.token)}>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-xs">{item.token}</p>
                        <p className="truncate text-[11px] text-muted-foreground">{item.sample}</p>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
