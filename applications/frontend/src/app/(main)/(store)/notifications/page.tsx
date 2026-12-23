"use client";

import Link from "next/link";
import { Bell, Package, Tag, Tent, UserRound } from "lucide-react";
import { RequireAuth } from "@/components/auth/require-auth";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";
import { QueryState } from "@/components/QueryState";
import { useMarkAllRead, useMarkRead, useNotifications } from "@/features/account/hooks";
import { formatRelative } from "@/helpers/format";
import { cn } from "@/helpers/cn";

const ICONS: Record<string, typeof Bell> = { order: Package, rental: Tent, promo: Tag, account: UserRound };

function NotificationList() {
  const query = useNotifications();
  const markAll = useMarkAllRead();
  const markRead = useMarkRead();
  return (
    <QueryState
      query={query}
      isEmpty={(d) => !d.items.length}
      empty={{ icon: <Bell size={26} />, title: "No notifications yet", description: "Order updates and member perks will appear here." }}
    >
      {(data) => (
    <>
      {data.unread > 0 && (
        <div className="mb-4 flex justify-end">
          <Button variant="outline" size="sm" onClick={() => markAll.mutate()} loading={markAll.isPending}>
            Mark all as read
          </Button>
        </div>
      )}
      <ul className="card divide-y divide-line">
        {data.items.map((n) => {
          const Icon = ICONS[n.type] ?? Bell;
          return (
            <li key={n.id}>
              <Link
                href={n.link ?? "#"}
                onClick={() => !n.read && markRead.mutate(n.id)}
                className={cn("flex gap-4 p-4 transition hover:bg-surface", !n.read && "bg-brand-50/60 dark:bg-brand-900/40")}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface text-brand-700 dark:text-brand-300">
                  <Icon size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 font-medium">
                    {n.title}
                    {!n.read && <span className="h-2 w-2 rounded-full bg-brand-600" aria-label="Unread" />}
                  </span>
                  <span className="block text-sm text-muted">{n.body}</span>
                </span>
                <span className="shrink-0 text-xs text-subtle">{formatRelative(n.createdAt)}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
      )}
    </QueryState>
  );
}

export default function NotificationsPage() {
  return (
    <div className="max-w-3xl">
      <PageHeader title="Notifications" description="Order updates, rental reminders, and member perks." />
      <RequireAuth>
        <NotificationList />
      </RequireAuth>
    </div>
  );
}
