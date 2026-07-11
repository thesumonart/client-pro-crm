"use client";

import {
  AtSign,
  Bell,
  Check,
  CheckCheck,
  Handshake,
  ListTodo,
  MessageSquare,
  Settings2,
  Trash2,
} from "lucide-react";
import * as React from "react";
import { PageContainer, PageHeader } from "@/components/shell/page-header";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { toast } from "@/components/ui/toast";
import { useTeamMap } from "@/hooks/use-crm";
import { useCollection } from "@/hooks/use-storage";
import { KEYS } from "@/lib/storage";
import type { AppNotification, NotificationCategory } from "@/lib/types";
import { cn, timeAgo } from "@/lib/utils";

const CAT_ICON: Record<
  NotificationCategory,
  { icon: React.ElementType; color: string }
> = {
  deal: { icon: Handshake, color: "text-violet-500 bg-violet-500/10" },
  task: { icon: ListTodo, color: "text-sky-500 bg-sky-500/10" },
  mention: { icon: AtSign, color: "text-primary bg-primary/10" },
  system: { icon: Settings2, color: "text-amber-500 bg-amber-500/10" },
  message: { icon: MessageSquare, color: "text-emerald-500 bg-emerald-500/10" },
};

export default function NotificationsPage() {
  const {
    data: notifications,
    hydrated,
    update,
    remove,
    replaceAll,
  } = useCollection<AppNotification>(KEYS.notifications);
  const teamMap = useTeamMap();
  const [tab, setTab] = React.useState<
    "all" | "unread" | "mentions" | "system"
  >("all");
  const [clearOpen, setClearOpen] = React.useState(false);

  const sorted = [...notifications].sort(
    (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
  );
  const filtered = sorted.filter((n) => {
    if (tab === "unread") return !n.read;
    if (tab === "mentions") return n.category === "mention";
    if (tab === "system") return n.category === "system";
    return true;
  });
  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllRead = () => {
    replaceAll(notifications.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  return (
    <PageContainer className="max-w-4xl">
      <PageHeader
        title="Notifications"
        description={
          unreadCount > 0
            ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`
            : "You're all caught up."
        }
        breadcrumbs={[
          { label: "Home", href: "/dashboard" },
          { label: "Notifications" },
        ]}
        actions={
          <>
            <Button
              variant="outline"
              onClick={markAllRead}
              disabled={unreadCount === 0}
            >
              <CheckCheck /> Mark all read
            </Button>
            <Button
              variant="outline"
              className="text-destructive"
              onClick={() => setClearOpen(true)}
              disabled={notifications.length === 0}
            >
              <Trash2 /> Clear all
            </Button>
          </>
        }
      />

      <Tabs
        value={tab}
        onValueChange={(v) => setTab(v as typeof tab)}
        tabs={[
          { value: "all", label: "All", count: notifications.length },
          { value: "unread", label: "Unread", count: unreadCount },
          {
            value: "mentions",
            label: "Mentions",
            count: notifications.filter((n) => n.category === "mention").length,
          },
          {
            value: "system",
            label: "System",
            count: notifications.filter((n) => n.category === "system").length,
          },
        ]}
      />

      <Card>
        {!hydrated ? (
          <div className="divide-y divide-border">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3 p-4">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description={
              tab === "unread"
                ? "You've read everything."
                : "Notifications will appear here."
            }
          />
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((n) => {
              const { icon: Icon, color } = CAT_ICON[n.category];
              const actor = n.actorId ? teamMap.get(n.actorId) : null;
              return (
                <li
                  key={n.id}
                  className={cn(
                    "group flex items-start gap-3 p-4 transition-colors hover:bg-muted/30",
                    !n.read && "bg-primary/[0.03]",
                  )}
                >
                  {actor ? (
                    <Avatar name={actor.name} colorIndex={actor.avatarColor} />
                  ) : (
                    <span
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full",
                        color,
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium leading-snug">{n.title}</p>
                      {!n.read && (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{n.body}</p>
                    <p className="mt-1 text-xs text-muted-foreground/70">
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    {!n.read && (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Mark read"
                        onClick={() => update(n.id, { read: true })}
                      >
                        <Check className="size-4" />
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label="Delete"
                      onClick={() => {
                        remove(n.id);
                        toast.success("Notification deleted");
                      }}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <ConfirmDialog
        open={clearOpen}
        onOpenChange={setClearOpen}
        title="Clear all notifications?"
        description="This will permanently remove all notifications."
        confirmLabel="Clear all"
        onConfirm={() => {
          replaceAll([]);
          toast.success("All notifications cleared");
          setClearOpen(false);
        }}
      />
    </PageContainer>
  );
}
