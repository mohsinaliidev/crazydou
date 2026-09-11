"use client";

import { CheckCircle2, Clock3, Copy, Trash2, UserCheck, XCircle } from "lucide-react";
import { useWorkflowEditorStore } from "@/features/workflows/store/editor-store";
import { cn } from "@/lib/utils";

interface NodeContextMenuProps {
  nodeId: string;
  x: number;
  y: number;
  onClose: () => void;
  onDuplicate: (nodeId: string) => void;
  onDelete: (nodeId: string) => void;
}

/**
 * Dev-only simulation controls (Phase 1/2 fake execution) — never shown in
 * production. See skills/workflow-editor/SKILL.md "Development helpers".
 */
export function NodeContextMenu({ nodeId, x, y, onClose, onDuplicate, onDelete }: NodeContextMenuProps) {
  const setNodeStatus = useWorkflowEditorStore((s) => s.setNodeStatus);
  const isDev = process.env.NODE_ENV !== "production";

  function simulate(status: Parameters<typeof setNodeStatus>[1]) {
    setNodeStatus(nodeId, "running");
    setTimeout(() => setNodeStatus(nodeId, status), status === "running" ? 0 : 450);
    onClose();
  }

  return (
    <div
      className="fixed z-50 min-w-48 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md"
      style={{ left: x, top: y }}
    >
      <MenuItem
        icon={Copy}
        label="Duplicate"
        onClick={() => {
          onDuplicate(nodeId);
          onClose();
        }}
      />
      <MenuItem
        icon={Trash2}
        label="Delete"
        onClick={() => {
          onDelete(nodeId);
          onClose();
        }}
      />
      {isDev && (
        <>
          <div className="my-1 h-px bg-border" />
          <p className="px-2 py-1 text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Simulate (dev only)
          </p>
          <MenuItem icon={CheckCircle2} label="Simulate Success" tone="success" onClick={() => simulate("success")} />
          <MenuItem icon={XCircle} label="Simulate Error" tone="danger" onClick={() => simulate("error")} />
          <MenuItem icon={Clock3} label="Simulate Slow" tone="neutral" onClick={() => simulate("running")} />
          <MenuItem icon={UserCheck} label="Simulate Approval" tone="warning" onClick={() => simulate("waiting_approval")} />
        </>
      )}
    </div>
  );
}

function MenuItem({
  icon: Icon,
  label,
  onClick,
  tone = "neutral",
}: {
  icon: typeof Copy;
  label: string;
  onClick: () => void;
  tone?: "neutral" | "success" | "danger" | "warning";
}) {
  const toneClass = {
    neutral: "",
    success: "text-success",
    danger: "text-danger",
    warning: "text-warning",
  }[tone];
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-muted",
        toneClass,
      )}
    >
      <Icon className="size-3.5" /> {label}
    </button>
  );
}
