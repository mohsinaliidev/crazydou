"use client";

import { useRouter } from "next/navigation";
import { Bot, Boxes, Play, Plug, Sparkles } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { NAV_SECTIONS } from "@/config/navigation";
import { useCreateWorkflow, useWorkflows } from "@/features/workflows/api/hooks";
import { useAgents } from "@/features/agents/api/hooks";
import { useConnectors } from "@/features/connections/api/hooks";
import { useUiStore } from "@/lib/store/ui-store";

export function CommandPalette() {
  const open = useUiStore((s) => s.isCommandPaletteOpen);
  const setOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setAiDrawerOpen = useUiStore((s) => s.setAiDrawerOpen);
  const router = useRouter();
  const createWorkflow = useCreateWorkflow();

  const { data: workflows = [] } = useWorkflows();
  const { data: agents = [] } = useAgents();
  const { data: connectors = [] } = useConnectors();

  function go(href: string) {
    setOpen(false);
    router.push(href);
  }

  async function handleCreateAutomation() {
    setOpen(false);
    const workflow = await createWorkflow.mutateAsync(undefined);
    router.push(`/automations/${workflow.id}`);
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Command>
        <CommandInput placeholder="Search pages, workflows, agents, apps…" />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>

          <CommandGroup heading="Crazydou AI">
            <CommandItem
              onSelect={() => {
                setOpen(false);
                setAiDrawerOpen(true);
              }}
            >
              <Sparkles /> Ask Crazydou
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Create">
            <CommandItem onSelect={handleCreateAutomation}>
              <Boxes /> Create Automation
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Workflows">
            {workflows.slice(0, 6).map((workflow) => (
              <CommandItem key={workflow.id} onSelect={() => go(`/automations/${workflow.id}`)}>
                <Boxes /> {workflow.name}
              </CommandItem>
            ))}
            <CommandItem onSelect={() => go("/automations")}>
              <Play /> View all automations
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Agents">
            {agents.slice(0, 5).map((agent) => (
              <CommandItem key={agent.id} onSelect={() => go("/agents")}>
                <Bot /> {agent.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />

          <CommandGroup heading="Apps">
            {connectors.slice(0, 5).map((connector) => (
              <CommandItem key={connector.id} onSelect={() => go("/apps")}>
                <Plug /> {connector.name}
              </CommandItem>
            ))}
          </CommandGroup>
          <CommandSeparator />

          {NAV_SECTIONS.map((section) => (
            <CommandGroup key={section.label} heading={section.label}>
              {section.items.map((item) => (
                <CommandItem key={item.href} onSelect={() => go(item.href)}>
                  <item.icon /> {item.label}
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
