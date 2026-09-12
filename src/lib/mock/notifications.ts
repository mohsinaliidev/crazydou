import type { NotificationRecord } from "@/types";

export const NOTIFICATIONS: NotificationRecord[] = [
  {
    id: "notif-1",
    title: "Workflow run succeeded",
    description: "SEO Content Engine finished with no errors.",
    tone: "success",
    createdAt: "2026-09-12T08:32:00Z",
    read: false,
  },
  {
    id: "notif-2",
    title: "Approval waiting",
    description: "Meta Ads Optimizer needs approval before publishing.",
    tone: "warning",
    createdAt: "2026-09-12T08:20:00Z",
    read: false,
  },
  {
    id: "notif-3",
    title: "Run failed",
    description: "Repository QA Agent failed at the PR review step.",
    tone: "danger",
    createdAt: "2026-09-12T06:40:00Z",
    read: false,
  },
  {
    id: "notif-4",
    title: "Mei Lin invited to workspace",
    description: "Invitation sent for the Editor role.",
    tone: "info",
    createdAt: "2026-09-11T15:10:00Z",
    read: true,
  },
  {
    id: "notif-5",
    title: "New automation created",
    description: "China Social Publisher was created from a template.",
    tone: "info",
    createdAt: "2026-09-10T11:05:00Z",
    read: true,
  },
];
