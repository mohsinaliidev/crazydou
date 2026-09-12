"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/shared/status-badge";
import { PageHeader } from "@/components/shared/page-header";
import {
  useInviteTeamMember,
  useRemoveTeamMember,
  useTeamMembers,
  useUpdateTeamMemberRole,
} from "@/features/team/api/hooks";
import type { TeamRole } from "@/types";

const ROLE_LABEL: Record<TeamRole, string> = {
  owner: "Owner",
  admin: "Admin",
  editor: "Editor",
  viewer: "Viewer",
};

const ROLE_OPTIONS: TeamRole[] = ["admin", "editor", "viewer"];

function InviteDialog() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeamRole>("editor");
  const inviteMember = useInviteTeamMember();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!email.trim()) return;
    await inviteMember.mutateAsync({ email: email.trim(), role });
    toast.success(`Invitation sent to ${email.trim()}`);
    setEmail("");
    setRole("editor");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(next) => setOpen(next)}>
      <DialogTrigger render={<Button size="sm" className="gap-1.5" />}>
        <UserPlus className="size-3.5" /> Invite
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Invite a team member</DialogTitle>
            <DialogDescription>They&apos;ll receive an email invitation to join this workspace.</DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-3">
            <Input
              type="email"
              required
              placeholder="teammate@company.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Select value={role} onValueChange={(value) => setRole((value as TeamRole) ?? "editor")}>
              <SelectTrigger>
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((option) => (
                  <SelectItem key={option} value={option}>
                    {ROLE_LABEL[option]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="submit" disabled={inviteMember.isPending} className="gap-1.5">
              {inviteMember.isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}
              Send invite
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function TeamManagement() {
  const { data, isLoading } = useTeamMembers();
  const updateRole = useUpdateTeamMemberRole();
  const removeMember = useRemoveTeamMember();

  return (
    <div>
      <PageHeader
        title="Team"
        description="Manage who has access to this workspace and what they can do."
        actions={<InviteDialog />}
      />

      <div className="p-4 sm:p-6">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : (
          <div className="divide-y divide-border overflow-hidden rounded-lg border border-border">
            {(data ?? []).map((member) => (
              <div key={member.id} className="flex items-center gap-3 bg-surface p-3">
                <Avatar>
                  <AvatarFallback>{member.avatarInitials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{member.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{member.email}</p>
                </div>
                {member.status === "invited" && <StatusBadge label="Invited" tone="warning" />}
                {member.role === "owner" ? (
                  <StatusBadge label="Owner" tone="purple" />
                ) : (
                  <Select
                    value={member.role}
                    onValueChange={(value) => value && updateRole.mutate({ id: member.id, role: value as TeamRole })}
                  >
                    <SelectTrigger className="w-28">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROLE_OPTIONS.map((option) => (
                        <SelectItem key={option} value={option}>
                          {ROLE_LABEL[option]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {member.role !== "owner" && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => removeMember.mutate(member.id)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
