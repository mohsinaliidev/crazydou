"use client";

import { useEffect, useState } from "react";
import { FileText, Loader2, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { chatApi, type LibraryItem } from "@/features/chat/api/client";
import { fileLabel, formatBytes } from "./format";

/** Every file you've sent in any conversation, in one place — the same idea as ChatGPT's Library. */
export function LibraryDialog({
  open,
  onOpenChange,
  onOpenConversation,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenConversation: (id: string) => void;
}) {
  const [items, setItems] = useState<LibraryItem[] | null>(null);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    chatApi.listLibrary().then((data) => !cancelled && setItems(data)).catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
  }, [open]);

  const images = items?.filter((i) => i.kind === "IMAGE") ?? [];
  const documents = items?.filter((i) => i.kind === "DOCUMENT") ?? [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-2xl" data-testid="library-dialog">
        <DialogHeader>
          <DialogTitle>Library</DialogTitle>
          <DialogDescription>Files and images you&apos;ve shared in your chats.</DialogDescription>
        </DialogHeader>

        {items === null ? (
          <div className="flex justify-center py-12">
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          </div>
        ) : items.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            Nothing here yet — attach a file or image in a chat and it will show up here.
          </p>
        ) : (
          <div className="space-y-5">
            {images.length > 0 && (
              <section>
                <h3 className="mb-2 text-xs font-medium text-muted-foreground">Images</h3>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {images.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      title={item.conversationTitle ?? item.name}
                      onClick={() => item.conversationId && onOpenConversation(item.conversationId)}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-border"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt={item.name} className="size-full object-cover transition-transform group-hover:scale-105" />
                    </button>
                  ))}
                </div>
              </section>
            )}
            {documents.length > 0 && (
              <section>
                <h3 className="mb-2 text-xs font-medium text-muted-foreground">Files</h3>
                <ul className="space-y-1">
                  {documents.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => item.conversationId && onOpenConversation(item.conversationId)}
                        className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-surface-hover"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-purple/15 text-accent-purple">
                          <FileText className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm">{item.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {fileLabel(item.name, item.mimeType)} · {formatBytes(item.size)}
                            {item.conversationTitle ? ` · ${item.conversationTitle}` : ""}
                          </span>
                        </span>
                        <MessageSquare className="size-4 shrink-0 text-muted-foreground" />
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
