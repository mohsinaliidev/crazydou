"use client";

import { useState } from "react";
import { Download, FileText, Loader2, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import type { Attachment } from "@/features/chat/api/client";
import { fileLabel, formatBytes } from "./format";

/** An uploaded file rendered as a first-class asset — thumbnail for images, a file card for documents. */
export function AttachmentCard({
  attachment,
  onRemove,
  uploading = false,
  error,
  compact = false,
}: {
  attachment: Pick<Attachment, "name" | "mimeType" | "size" | "kind"> & { url?: string };
  onRemove?: () => void;
  uploading?: boolean;
  error?: string;
  compact?: boolean;
}) {
  const [zoom, setZoom] = useState(false);
  const isImage = attachment.kind === "IMAGE" && attachment.url;

  const remove = onRemove && (
    <button
      type="button"
      onClick={onRemove}
      aria-label={`Remove ${attachment.name}`}
      className="absolute -top-1.5 -right-1.5 flex size-5 items-center justify-center rounded-full border border-border-strong bg-surface-raised text-muted-foreground hover:text-foreground"
    >
      <X className="size-3" />
    </button>
  );

  if (isImage) {
    const size = compact ? "size-16" : "max-h-56 max-w-[min(18rem,100%)]";
    return (
      <div className="relative w-fit" data-testid="attachment-image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={attachment.url}
          alt={attachment.name}
          onClick={() => !uploading && setZoom(true)}
          className={`${size} cursor-zoom-in rounded-2xl border border-border object-cover ${uploading ? "opacity-50" : ""}`}
        />
        {uploading && <Loader2 className="absolute inset-0 m-auto size-5 animate-spin" />}
        {remove}
        <Dialog open={zoom} onOpenChange={setZoom}>
          <DialogContent showCloseButton className="max-w-[min(56rem,calc(100%-2rem))] sm:max-w-4xl">
            <DialogTitle className="truncate pr-8">{attachment.name}</DialogTitle>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={attachment.url} alt={attachment.name} className="max-h-[75dvh] w-full rounded-lg object-contain" />
            <a
              href={attachment.url}
              download={attachment.name}
              className="flex w-fit items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <Download className="size-3.5" /> Download
            </a>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  const body = (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent-purple/15 text-accent-purple">
        {uploading ? <Loader2 className="size-4 animate-spin" /> : <FileText className="size-4" />}
      </span>
      <span className="min-w-0 text-left">
        <span className="block max-w-44 truncate text-sm font-medium">{attachment.name}</span>
        <span className={`block text-xs ${error ? "text-danger" : "text-muted-foreground"}`}>
          {error ?? `${fileLabel(attachment.name, attachment.mimeType)} · ${formatBytes(attachment.size)}`}
        </span>
      </span>
    </>
  );

  const className =
    "relative flex w-fit items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-2 transition-colors";

  return attachment.url && !uploading ? (
    <a href={attachment.url} download={attachment.name} className={`${className} hover:bg-surface-hover`} data-testid="attachment-file">
      {body}
    </a>
  ) : (
    <div className={className} data-testid="attachment-file">
      {body}
      {remove}
    </div>
  );
}
