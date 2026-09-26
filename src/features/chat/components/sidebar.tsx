"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import {
  Ellipsis,
  LayoutDashboard,
  Library,
  LogOut,
  PanelLeftClose,
  Pencil,
  Pin,
  PinOff,
  Search,
  Settings,
  Sparkles,
  SquarePen,
  Trash2,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { chatApi, type ConversationSummary } from "@/features/chat/api/client";
import { initials } from "./format";

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}

function ConversationRow({
  conversation,
  active,
  onOpen,
  onTogglePin,
  onRename,
  onAskDelete,
}: {
  conversation: ConversationSummary;
  active: boolean;
  onOpen: () => void;
  onTogglePin: () => void;
  onRename: (title: string) => void;
  onAskDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(conversation.title ?? "");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  function commit() {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== conversation.title) onRename(next);
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !editing && onOpen()}
      onKeyDown={(e) => e.key === "Enter" && !editing && onOpen()}
      data-testid="conversation-row"
      data-active={active}
      className={`group flex h-9 cursor-pointer items-center justify-between gap-1 rounded-lg px-3 text-sm transition-colors hover:bg-surface-hover ${
        active ? "bg-surface-hover" : ""
      }`}
    >
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(conversation.title ?? "");
              setEditing(false);
            }
          }}
          aria-label="Rename chat"
          className="min-w-0 flex-1 rounded bg-background px-1.5 py-0.5 outline-none ring-1 ring-border-strong"
        />
      ) : (
        <span className="min-w-0 flex-1 truncate">{conversation.title ?? "New chat"}</span>
      )}

      {!editing && (
        <DropdownMenu>
          <DropdownMenuTrigger
            aria-label="Chat options"
            data-testid="conversation-menu"
            onClick={(e) => e.stopPropagation()}
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100"
          >
            <Ellipsis className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-44">
            <DropdownMenuItem onClick={onTogglePin} className="gap-2.5">
              {conversation.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
              {conversation.pinned ? "Unpin" : "Pin"}
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                setDraft(conversation.title ?? "");
                setEditing(true);
              }}
              className="gap-2.5"
            >
              <Pencil className="size-4" /> Rename
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onAskDelete} className="gap-2.5 text-danger focus:text-danger">
              <Trash2 className="size-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

export function Sidebar({
  open,
  onClose,
  conversations,
  activeId,
  userName,
  userEmail,
  searchOpen,
  onSearchOpenChange,
  onNewChat,
  onOpenConversation,
  onTogglePin,
  onRename,
  onDelete,
  onOpenLibrary,
  onOpenPersonalization,
}: {
  open: boolean;
  onClose: () => void;
  conversations: ConversationSummary[];
  activeId: string | null;
  userName: string;
  userEmail: string;
  searchOpen: boolean;
  onSearchOpenChange: (open: boolean) => void;
  onNewChat: () => void;
  onOpenConversation: (id: string) => void;
  onTogglePin: (c: ConversationSummary) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onOpenLibrary: () => void;
  onOpenPersonalization: () => void;
}) {
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ConversationSummary | null>(null);
  const debounced = useDebounced(query.trim(), 250);
  const searchRef = useRef<HTMLInputElement>(null);

  // Closing search (by any path) discards the query; adjusting state during
  // render on a prop change is the sanctioned way to do that without an effect.
  const [prevSearchOpen, setPrevSearchOpen] = useState(searchOpen);
  if (prevSearchOpen !== searchOpen) {
    setPrevSearchOpen(searchOpen);
    if (!searchOpen) setQuery("");
  }

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const { data: results, isFetching } = useQuery({
    queryKey: ["chat", "search", debounced],
    queryFn: () => chatApi.listConversations(debounced),
    enabled: searchOpen && debounced.length > 0,
  });

  const pinned = conversations.filter((c) => c.pinned);
  const recents = conversations.filter((c) => !c.pinned);
  const searching = searchOpen && debounced.length > 0;

  const rows = (list: ConversationSummary[]) =>
    list.map((c) => (
      <ConversationRow
        key={c.id}
        conversation={c}
        active={c.id === activeId}
        onOpen={() => {
          onOpenConversation(c.id);
          onSearchOpenChange(false);
        }}
        onTogglePin={() => onTogglePin(c)}
        onRename={(title) => onRename(c.id, title)}
        onAskDelete={() => setDeleteTarget(c)}
      />
    ));

  const navButton =
    "flex h-9 w-full items-center gap-3 rounded-lg px-3 text-sm transition-colors hover:bg-surface-hover";

  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        data-testid="chat-sidebar"
        data-open={open}
        className={`fixed inset-y-0 left-0 z-40 flex w-[280px] shrink-0 flex-col border-r border-border bg-background transition-[transform,margin] duration-200 lg:static lg:z-auto ${
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:-ml-[280px]"
        }`}
      >
        <div className="flex h-14 items-center justify-between px-4">
          <span className="flex items-center gap-2 text-[15px] font-semibold">
            <Sparkles className="size-4 text-accent-purple" /> Crazy Dou
          </span>
          <div className="flex items-center gap-1 text-muted-foreground">
            <button
              type="button"
              onClick={() => onSearchOpenChange(!searchOpen)}
              aria-label="Search chats"
              data-testid="search-toggle"
              className="flex size-8 items-center justify-center rounded-lg hover:bg-surface-hover hover:text-foreground"
            >
              <Search className="size-[18px]" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              data-testid="sidebar-close"
              className="flex size-8 items-center justify-center rounded-lg hover:bg-surface-hover hover:text-foreground"
            >
              <PanelLeftClose className="size-[18px]" />
            </button>
          </div>
        </div>

        <div className="space-y-0.5 px-2">
          <button type="button" onClick={onNewChat} className={`${navButton} bg-surface-hover`} data-testid="new-chat">
            <SquarePen className="size-[18px]" /> New chat
          </button>
          <button type="button" onClick={onOpenLibrary} className={navButton} data-testid="open-library">
            <Library className="size-[18px]" /> Library
          </button>
        </div>

        {searchOpen && (
          <div className="relative mx-2 mt-3">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && onSearchOpenChange(false)}
              placeholder="Search chats"
              aria-label="Search chats"
              data-testid="search-input"
              className="h-9 w-full rounded-lg border border-border bg-surface pr-8 pl-9 text-sm outline-none focus:border-border-strong"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
        )}

        <div className="mt-3 min-h-0 flex-1 space-y-4 overflow-y-auto px-2 pb-2" data-testid="conversation-list">
          {searching ? (
            <section>
              <h3 className="px-3 pb-1 text-xs font-medium text-muted-foreground">Results</h3>
              {isFetching && !results ? (
                <p className="px-3 py-2 text-sm text-muted-foreground">Searching…</p>
              ) : results && results.length > 0 ? (
                rows(results)
              ) : (
                <p className="px-3 py-2 text-sm text-muted-foreground">No chats found.</p>
              )}
            </section>
          ) : (
            <>
              {pinned.length > 0 && (
                <section data-testid="pinned-section">
                  <h3 className="px-3 pb-1 text-xs font-medium text-muted-foreground">Pinned</h3>
                  {rows(pinned)}
                </section>
              )}
              <section>
                <h3 className="px-3 pb-1 text-xs font-medium text-muted-foreground">Recents</h3>
                {recents.length === 0 && pinned.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-muted-foreground">Your conversations will show up here.</p>
                ) : (
                  rows(recents)
                )}
              </section>
            </>
          )}
        </div>

        <div className="border-t border-border p-2">
          <DropdownMenu>
            <DropdownMenuTrigger
              data-testid="user-menu"
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-surface-hover"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-purple/25 text-xs font-semibold text-accent-purple">
                {initials(userName)}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">{userName}</span>
                <span className="block text-xs text-muted-foreground">Self-hosted</span>
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" className="w-64">
              <div className="flex items-center gap-2 px-2 py-2 text-sm text-muted-foreground">
                <UserRound className="size-4" />
                <span className="truncate">{userEmail}</span>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onOpenPersonalization} className="gap-2.5 py-2" data-testid="open-personalization">
                <Sparkles className="size-4" /> Personalization
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/overview" />} className="gap-2.5 py-2">
                <LayoutDashboard className="size-4" /> SEO &amp; Social dashboard
              </DropdownMenuItem>
              <DropdownMenuItem render={<Link href="/settings" />} className="gap-2.5 py-2">
                <Settings className="size-4" /> Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })} className="gap-2.5 py-2" data-testid="log-out">
                <LogOut className="size-4" /> Log out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </aside>

      <Dialog open={Boolean(deleteTarget)} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-sm" data-testid="delete-dialog">
          <DialogHeader>
            <DialogTitle>Delete chat?</DialogTitle>
            <DialogDescription>
              This will delete <span className="font-medium text-foreground">{deleteTarget?.title ?? "this chat"}</span> and any files
              shared in it. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              data-testid="confirm-delete"
              onClick={() => {
                if (deleteTarget) onDelete(deleteTarget.id);
                setDeleteTarget(null);
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
