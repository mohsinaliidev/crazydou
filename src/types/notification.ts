export type NotificationTone = "info" | "success" | "warning" | "danger";

export interface NotificationRecord {
  id: string;
  title: string;
  description: string;
  tone: NotificationTone;
  createdAt: string;
  read: boolean;
}
