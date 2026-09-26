"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Mic,
  Megaphone,
  MessageSquareText,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import {
  useCampaigns,
  useContentList,
  useCreateCampaign,
  useCreateContent,
  useDeleteCampaign,
  useDeleteContent,
  useUpdateContentStatus,
} from "@/features/social/api/hooks";
import type { ContentItem, ContentType } from "@/features/social/api/client";

// Image and ad-creative generation exist in the API but still run against a
// placeholder image provider (Stable Diffusion isn't enabled), so they're not
// offered here rather than producing fake pictures.
const CONTENT_TYPES: { value: ContentType; label: string; icon: typeof Sparkles }[] = [
  { value: "CAPTION", label: "Caption + hashtags", icon: MessageSquareText },
  { value: "VOICE", label: "Voice-over", icon: Mic },
];
// Existing items of a type that's no longer offered still need a label.
const TYPE_LABELS: Record<ContentType, string> = {
  CAPTION: "Caption + hashtags",
  VOICE: "Voice-over",
  IMAGE: "Image",
  AD: "Ad creative",
};

const STATUS_TONE: Record<ContentItem["status"], "neutral" | "info" | "warning" | "success" | "danger"> = {
  DRAFT: "neutral",
  PENDING_REVIEW: "info",
  APPROVED: "warning",
  SCHEDULED: "warning",
  PUBLISHED: "success",
  FAILED: "danger",
};

export function SocialStudio() {
  return (
    <div>
      <PageHeader
        title="Social Studio"
        description="Generate captions and voice-overs with the same self-hosted models as SEO — review before anything goes out."
      />
      <Tabs defaultValue="content" className="px-4 pt-3 sm:px-6">
        <TabsList>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
        </TabsList>
        <TabsContent value="content" className="py-4">
          <ContentTab />
        </TabsContent>
        <TabsContent value="campaigns" className="py-4">
          <CampaignsTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ContentTab() {
  const { data: content = [], isLoading } = useContentList();
  const createContent = useCreateContent();
  const [type, setType] = useState<ContentType>("CAPTION");
  const [prompt, setPrompt] = useState("");
  const [selected, setSelected] = useState<ContentItem | null>(null);

  async function handleGenerate() {
    if (!prompt.trim()) return;
    await createContent.mutateAsync({ type, prompt: prompt.trim() });
    setPrompt("");
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface p-3 sm:flex-row sm:items-center">
        <Select value={type} onValueChange={(v) => setType(v as ContentType)}>
          <SelectTrigger className="sm:w-52">
            <SelectValue>{(value: ContentType) => TYPE_LABELS[value] ?? value}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            {CONTENT_TYPES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                <option.icon className="size-3.5" /> {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
          placeholder="Describe what to generate — e.g. “Launch post for our new plumbing service in Lahore”"
          className="flex-1"
        />
        <Button onClick={handleGenerate} disabled={!prompt.trim() || createContent.isPending} className="gap-1.5">
          {createContent.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
          Generate
        </Button>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : content.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="No content yet"
          description="Generate a caption, image, voice-over or ad above — it'll show up here for review."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Type</TableHead>
              <TableHead>Prompt</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="w-0" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {content.map((item) => (
              <TableRow
                key={item.id}
                className="cursor-pointer"
                onClick={() => setSelected(item)}
              >
                <TableCell>{TYPE_LABELS[item.type] ?? item.type}</TableCell>
                <TableCell className="max-w-xs truncate">{item.prompt ?? item.title ?? "—"}</TableCell>
                <TableCell>
                  <StatusBadge
                    label={item.status === "DRAFT" ? "Generating…" : formatStatus(item.status)}
                    tone={STATUS_TONE[item.status]}
                  />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(item.createdAt).toLocaleDateString()}
                </TableCell>
                <TableCell />
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <ContentDetailDialog item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function ContentDetailDialog({ item, onClose }: { item: ContentItem | null; onClose: () => void }) {
  const updateStatus = useUpdateContentStatus();
  const deleteContent = useDeleteContent();

  if (!item) return null;
  const caption = item.captions[0];

  return (
    <Dialog open={Boolean(item)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{TYPE_LABELS[item.type] ?? item.type}</DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <p className="text-xs text-muted-foreground">Prompt</p>
          <p className="text-sm">{item.prompt}</p>

          {item.status === "DRAFT" && (
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-3.5 animate-spin" /> Generating…
            </p>
          )}

          {caption && (
            <div className="rounded-lg border border-border bg-surface p-3">
              <p className="text-sm whitespace-pre-wrap">{caption.text}</p>
              {caption.hashtags.length > 0 && (
                <p className="mt-2 text-sm text-accent-purple">
                  {caption.hashtags.map((h) => `#${h}`).join(" ")}
                </p>
              )}
            </div>
          )}

          {item.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.imageUrl} alt="" className="w-full rounded-lg border border-border" />
          )}

          {item.voiceUrl && (
            <audio controls src={item.voiceUrl} className="w-full">
              <track kind="captions" />
            </audio>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="ghost"
            className="gap-1.5 text-danger hover:text-danger"
            onClick={() => {
              deleteContent.mutate(item.id);
              onClose();
            }}
          >
            <Trash2 className="size-3.5" /> Delete
          </Button>
          {item.status === "PENDING_REVIEW" && (
            <Button
              className="gap-1.5"
              onClick={() => updateStatus.mutate({ id: item.id, status: "APPROVED" })}
            >
              <CheckCircle2 className="size-3.5" /> Approve
            </Button>
          )}
          {item.status === "APPROVED" && (
            <Button
              className="gap-1.5"
              title="Marks it published in Crazy Dou's own records — no platform account is connected yet, so nothing posts live."
              onClick={() => updateStatus.mutate({ id: item.id, status: "PUBLISHED" })}
            >
              Mark as published
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CampaignsTab() {
  const { data: campaigns = [], isLoading } = useCampaigns();
  const createCampaign = useCreateCampaign();
  const deleteCampaign = useDeleteCampaign();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  async function handleCreate() {
    if (!name.trim() || !budget || !startDate || !endDate) return;
    await createCampaign.mutateAsync({
      name: name.trim(),
      budget: Number(budget),
      startDate,
      endDate,
    });
    setName("");
    setBudget("");
    setStartDate("");
    setEndDate("");
    setOpen(false);
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <Button className="gap-1.5" onClick={() => setOpen(true)}>
            <Plus className="size-3.5" /> New campaign
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New campaign</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input placeholder="Campaign name" value={name} onChange={(e) => setName(e.target.value)} />
              <Input
                type="number"
                placeholder="Budget (USD)"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
              <div className="flex gap-2">
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={createCampaign.isPending}>
                Create
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Loading…</p>
      ) : campaigns.length === 0 ? (
        <EmptyState
          icon={Megaphone}
          title="No campaigns yet"
          description="Create a campaign to group ad creative and track budget across a date range."
        />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Budget</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Ads</TableHead>
              <TableHead className="w-0" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => (
              <TableRow key={campaign.id}>
                <TableCell className="font-medium">{campaign.name}</TableCell>
                <TableCell>${Number(campaign.budget).toLocaleString()}</TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(campaign.startDate).toLocaleDateString()} –{" "}
                  {new Date(campaign.endDate).toLocaleDateString()}
                </TableCell>
                <TableCell>
                  <StatusBadge label={formatStatus(campaign.status)} tone="neutral" />
                </TableCell>
                <TableCell className="text-muted-foreground">{campaign.ads.length}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete campaign"
                    onClick={() => deleteCampaign.mutate(campaign.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

function formatStatus(status: string): string {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
}
