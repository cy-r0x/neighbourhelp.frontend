"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ApiError,
  fetchNotifications,
  fetchUnreadNotificationCount,
  markAllNotificationsRead,
  markNotificationRead,
  type AppNotification,
} from "@/lib/api";
import { formatRelativeTime } from "@/lib/feed-mock";
import { subscribeNotificationsChanged } from "@/lib/invalidation";
import { Bell, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

function hrefForNotification(item: AppNotification): string {
  switch (item.type) {
    case "OFFER_RECEIVED":
      return "/offers";
    case "OFFER_ACCEPTED":
    case "NEARBY_HELP_REQUEST":
      return "/";
    case "FEEDBACK_RECEIVED":
      return "/profile";
    default:
      return "/";
  }
}

export function NotificationsBell() {
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshUnread = useCallback(async () => {
    try {
      const count = await fetchUnreadNotificationCount();
      setUnread(count);
    } catch {
      // keep last known count
    }
  }, []);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const page = await fetchNotifications({ limit: 12 });
      setItems(page.items);
      void refreshUnread();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, [refreshUnread]);

  useEffect(() => {
    void refreshUnread();
    const timer = window.setInterval(() => {
      void refreshUnread();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [refreshUnread]);

  useEffect(() => {
    return subscribeNotificationsChanged(() => {
      void refreshUnread();
      if (open) void loadList();
    });
  }, [refreshUnread, loadList, open]);

  useEffect(() => {
    if (open) void loadList();
  }, [open, loadList]);

  async function onItemClick(item: AppNotification) {
    try {
      if (!item.readAt) {
        await markNotificationRead(item.id);
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id
              ? { ...row, readAt: new Date().toISOString() }
              : row,
          ),
        );
        setUnread((count) => Math.max(0, count - 1));
      }
    } catch {
      // navigate anyway
    }
    setOpen(false);
    router.push(hrefForNotification(item));
  }

  async function onMarkAll() {
    try {
      await markAllNotificationsRead();
      setItems((prev) =>
        prev.map((row) => ({
          ...row,
          readAt: row.readAt ?? new Date().toISOString(),
        })),
      );
      setUnread(0);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not mark notifications read.",
      );
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="relative size-10 cursor-pointer rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label={
              unread > 0
                ? `Notifications, ${unread} unread`
                : "Notifications"
            }
          />
        }
      >
        <Bell className="size-4" aria-hidden />
        {unread > 0 ? (
          <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-white ring-2 ring-card">
            {unread > 99 ? "99+" : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[min(100vw-2rem,22rem)] p-0">
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <DropdownMenuLabel className="p-0 text-sm font-semibold">
            Notifications
          </DropdownMenuLabel>
          {unread > 0 ? (
            <button
              type="button"
              className="cursor-pointer text-xs font-medium text-primary hover:underline"
              onClick={() => void onMarkAll()}
            >
              Mark all read
            </button>
          ) : null}
        </div>
        <DropdownMenuSeparator className="my-0" />
        <div className="max-h-80 overflow-y-auto">
          {loading && items.length === 0 ? (
            <div className="flex justify-center py-8 text-muted-foreground">
              <LoaderCircle className="size-5 animate-spin" aria-hidden />
            </div>
          ) : error ? (
            <p className="px-3 py-4 text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : items.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">
              No notifications yet
            </p>
          ) : (
            items.map((item) => (
              <DropdownMenuItem
                key={item.id}
                className={`cursor-pointer flex-col items-start gap-0.5 rounded-none px-3 py-2.5 ${
                  item.readAt ? "" : "bg-primary/5"
                }`}
                onClick={() => void onItemClick(item)}
              >
                <span className="text-sm font-medium text-foreground">
                  {item.title}
                </span>
                <span className="line-clamp-2 text-xs text-muted-foreground">
                  {item.body}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {formatRelativeTime(item.createdAt)}
                </span>
              </DropdownMenuItem>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
