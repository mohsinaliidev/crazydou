"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { chatApi } from "@/features/chat/api/client";

const MAX = 1500;

/** Custom instructions: real, per-user text prepended to the model's system prompt on every reply. */
export function PersonalizationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg" data-testid="personalization-dialog">
        {/* Mounts only while open, so it loads fresh values every time without an effect-driven reset. */}
        <PersonalizationForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PersonalizationForm({ onClose }: { onClose: () => void }) {
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    chatApi
      .getPreferences()
      .then((p) => !cancelled && setValue(p.customInstructions))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  async function save() {
    setSaving(true);
    try {
      await chatApi.setPreferences(value);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
        <DialogHeader>
          <DialogTitle>Personalization</DialogTitle>
          <DialogDescription>
            Tell Crazy Dou how you&apos;d like it to respond. These instructions apply to every new reply.
          </DialogDescription>
        </DialogHeader>
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value.slice(0, MAX))}
          disabled={loading}
          rows={7}
          placeholder="e.g. I run an SEO agency in Lahore. Keep answers practical and concise, and show examples for local businesses."
          aria-label="Custom instructions"
          className="w-full resize-none rounded-xl border border-border bg-surface px-3 py-2.5 text-sm outline-none focus:border-border-strong"
        />
        <p className="-mt-2 text-right text-xs text-muted-foreground">
          {value.length}/{MAX}
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={saving || loading}>
            {saving && <Loader2 className="size-4 animate-spin" />} Save
          </Button>
        </DialogFooter>
    </>
  );
}
