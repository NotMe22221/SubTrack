"use client";

import Link from "next/link";
import { Bell, CalendarClock, CheckCheck, FlaskConical, Settings } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

export function NotificationsPage() {
  const {
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();
  const unread = notifications.filter((notification) => !notification.read).length;

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader
        eyebrow="Stay ahead"
        title="Notifications"
        description={`${unread} unread reminder${unread === 1 ? "" : "s"} for upcoming renewals and trial endings.`}
        action={
          <div className="flex gap-2">
            <Link href="/settings">
              <Button variant="outline">
                <Settings />
                Preferences
              </Button>
            </Link>
            <Button
              variant="secondary"
              onClick={markAllNotificationsRead}
              disabled={unread === 0}
            >
              <CheckCheck />
              Mark all read
            </Button>
          </div>
        }
      />

      {notifications.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <Bell className="size-5" />
            </span>
            <h2 className="mt-4 font-semibold">You’re all caught up</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Upcoming renewal and trial reminders will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden py-0">
          <CardContent className="divide-y p-0">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  "flex gap-4 p-4 transition-colors sm:p-5",
                  !notification.read && "bg-primary/[0.035]",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                    notification.kind === "trial"
                      ? "bg-blue-500/10 text-blue-600"
                      : "bg-primary/10 text-primary",
                  )}
                >
                  {notification.kind === "trial" ? (
                    <FlaskConical className="size-4.5" />
                  ) : (
                    <CalendarClock className="size-4.5" />
                  )}
                </span>
                <Link
                  href={`/subscriptions/${notification.subscriptionId}`}
                  className="min-w-0 flex-1"
                  onClick={() => {
                    if (!notification.read) markNotificationRead(notification.id);
                  }}
                >
                  <div className="flex items-start gap-2">
                    <p className="text-sm font-medium">{notification.title}</p>
                    {!notification.read && (
                      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" />
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    {notification.body}
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {format(parseISO(notification.dueDate), "EEEE, MMMM d")}
                  </p>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => markNotificationRead(notification.id)}
                >
                  {notification.read ? "Unread" : "Read"}
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
