"use client";

import { AlertTriangle, Bell, CheckCircle2, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { useMarkNotificationRead, useNotifications } from "@/features/notifications/api/hooks";
import type { NotificationTone } from "@/types";

const TONE_ICON: Record<NotificationTone, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertTriangle,
};

const TONE_CLASSES: Record<NotificationTone, string> = {
  info: "bg-accent-blue/15 text-accent-blue",
  success: "bg-success/15 text-success",
  warning: "bg-warning/15 text-warning",
  danger: "bg-danger/15 text-danger",
};

export function NotificationsPopover() {
  const { data } = useNotifications();
  const markRead = useMarkNotificationRead();
  const notifications = data ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`} className="relative" />
        }
      >
        <Bell />
        {unreadCount > 0 && (
          <span className="absolute top-0.5 right-0.5 flex size-3.5 items-center justify-center rounded-full bg-danger text-[9px] font-medium text-danger-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <PopoverHeader className="border-b border-border px-3 py-2.5">
          <PopoverTitle>Notifications</PopoverTitle>
        </PopoverHeader>
        <div className="max-h-80 overflow-y-auto">
          {notifications.length === 0 ? (
            <p className="p-4 text-center text-xs text-muted-foreground">You&apos;re all caught up.</p>
          ) : (
            <ul>
              {notifications.map((notification) => {
                const Icon = TONE_ICON[notification.tone];
                return (
                  <li key={notification.id}>
                    <button
                      type="button"
                      onClick={() => !notification.read && markRead.mutate(notification.id)}
                      className={cn(
                        "flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors duration-[var(--duration-fast)] hover:bg-surface-hover",
                        !notification.read && "bg-accent-purple/[0.03]",
                      )}
                    >
                      <span className={cn("mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full", TONE_CLASSES[notification.tone])}>
                        <Icon className="size-3" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-xs", !notification.read && "font-medium")}>{notification.title}</p>
                        <p className="mt-0.5 text-[11px] text-muted-foreground">{notification.description}</p>
                      </div>
                      {!notification.read && <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent-purple" aria-hidden="true" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
