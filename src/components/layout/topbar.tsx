"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  Boxes,
  Building2,
  ChevronDown,
  Film,
  Folder,
  GitBranch,
  HelpCircle,
  LayoutGrid,
  Megaphone,
  Menu,
  Plug,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { NotificationsPopover } from "@/features/notifications/components/notifications-popover";
import { useCreateWorkflow } from "@/features/workflows/api/hooks";
import { useUiStore } from "@/lib/store/ui-store";

const CREATE_ITEMS = [
  { label: "Agent", icon: Bot, href: "/agents" },
  { label: "Project", icon: Folder, href: "/projects" },
  { label: "SEO Project", icon: Search, href: "/seo" },
  { label: "Campaign", icon: Megaphone, href: "/marketing" },
  { label: "Media Project", icon: Film, href: "/media" },
  { label: "Developer Task", icon: GitBranch, href: "/developer" },
  { label: "China Project", icon: Building2, href: "/china" },
  { label: "Connection", icon: Plug, href: "/connections" },
  { label: "From Template", icon: LayoutGrid, href: "/community" },
];

export function Topbar() {
  const setCommandPaletteOpen = useUiStore((s) => s.setCommandPaletteOpen);
  const setAiDrawerOpen = useUiStore((s) => s.setAiDrawerOpen);
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen);
  const createWorkflow = useCreateWorkflow();
  const router = useRouter();

  async function handleCreateAutomation() {
    const workflow = await createWorkflow.mutateAsync(undefined);
    router.push(`/automations/${workflow.id}`);
  }

  return (
    <header className="flex h-12 items-center gap-2 border-b border-border bg-surface-raised/95 px-3 shadow-sm shadow-slate-950/[0.03] sm:px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={() => setMobileNavOpen(true)}
        aria-label="Open navigation"
      >
        <Menu />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="sm" className="hidden gap-1.5 sm:inline-flex" />
          }
        >
          <span className="font-medium">Crazydou Workspace</span>
          <ChevronDown className="size-3.5 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem>Crazydou Workspace</DropdownMenuItem>
          <DropdownMenuItem disabled>+ Create workspace</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        type="button"
        onClick={() => setCommandPaletteOpen(true)}
        className="ml-1 hidden flex-1 items-center gap-2 rounded-md border border-border bg-background px-3 py-1.5 text-left text-sm text-foreground/70 transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover hover:text-foreground md:flex md:max-w-sm"
      >
        <Search className="size-3.5" aria-hidden="true" />
        Search Crazydou…
        <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <Button
          variant="ghost"
          size="icon-sm"
          className="md:hidden"
          onClick={() => setCommandPaletteOpen(true)}
          aria-label="Search"
        >
          <Search />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button size="sm" className="hidden gap-1.5 sm:inline-flex" />}
          >
            <Plus className="size-3.5" /> Create
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Create</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleCreateAutomation} disabled={createWorkflow.isPending}>
              <Boxes className="size-3.5" /> Automation
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setAiDrawerOpen(true)}>
              <Sparkles className="size-3.5" /> Ask Crazydou
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            {CREATE_ITEMS.map((item) => (
              <DropdownMenuItem key={item.label} render={<Link href={item.href} />}>
                <item.icon className="size-3.5" /> {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 border-accent-purple/30 text-accent-purple hover:bg-accent-purple/10"
          onClick={() => setAiDrawerOpen(true)}
        >
          <Sparkles className="size-3.5" />
          <span className="hidden sm:inline">Crazydou AI</span>
        </Button>
        <NotificationsPopover />
        <Button variant="ghost" size="icon-sm" aria-label="Help" className="hidden sm:inline-flex">
          <HelpCircle />
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger render={<button type="button" aria-label="User menu" />}>
            <Avatar size="sm">
              <AvatarFallback>AA</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Abdullah Azam</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
