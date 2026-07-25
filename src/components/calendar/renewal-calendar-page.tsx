"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight, FlaskConical, ReceiptText } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatCurrency,
  renewalEventsForMonth,
} from "@/lib/calculations";
import { cn } from "@/lib/utils";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function RenewalCalendarPage() {
  const { subscriptions } = useApp();
  const [month, setMonth] = useState(startOfMonth(new Date()));
  const events = useMemo(
    () => renewalEventsForMonth(subscriptions, month),
    [month, subscriptions],
  );
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });
  const renewalTotal = events
    .filter((event) => event.kind === "renewal")
    .reduce((sum, event) => sum + event.subscription.price, 0);
  const trialCount = events.filter((event) => event.kind === "trial").length;

  return (
    <div>
      <PageHeader
        eyebrow="Schedule"
        title="Renewal calendar"
        description="Payments and trial endings arranged in one monthly view."
        action={
          <Button variant="outline" onClick={() => setMonth(startOfMonth(new Date()))}>
            Today
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <ReceiptText className="size-4.5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Scheduled this month</p>
              <p className="metric-number mt-1 text-xl font-semibold">
                {formatCurrency(renewalTotal)}
              </p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <span className="flex size-10 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-600">
              <FlaskConical className="size-4.5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Trials ending</p>
              <p className="metric-number mt-1 text-xl font-semibold">{trialCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden py-0">
        <CardHeader className="flex flex-row items-center justify-between border-b py-4">
          <div>
            <CardTitle>{format(month, "MMMM yyyy")}</CardTitle>
            <CardDescription>{events.length} scheduled events</CardDescription>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous month"
              onClick={() => setMonth((current) => subMonths(current, 1))}
            >
              <ChevronLeft />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next month"
              onClick={() => setMonth((current) => addMonths(current, 1))}
            >
              <ChevronRight />
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-7 border-b bg-muted/35">
            {weekDays.map((day) => (
              <div
                key={day}
                className="px-2 py-2.5 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground sm:text-xs"
              >
                {day}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {days.map((day) => {
              const dayEvents = events.filter((event) => isSameDay(event.date, day));
              return (
                <div
                  key={day.toISOString()}
                  className={cn(
                    "min-h-24 border-b border-e p-1.5 sm:min-h-32 sm:p-2",
                    !isSameMonth(day, month) && "bg-muted/25 text-muted-foreground",
                  )}
                >
                  <div
                    className={cn(
                      "mb-1 flex size-6 items-center justify-center rounded-full text-xs",
                      isSameDay(day, new Date()) && "bg-primary font-semibold text-primary-foreground",
                    )}
                  >
                    {format(day, "d")}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <Link
                        key={`${event.kind}-${event.subscription.id}-${day.toISOString()}`}
                        href={`/subscriptions/${event.subscription.id}`}
                        className={cn(
                          "block truncate rounded-md px-1.5 py-1 text-[9px] font-medium sm:text-[11px]",
                          event.kind === "trial"
                            ? "bg-blue-500/10 text-blue-700 dark:text-blue-400"
                            : "bg-primary/10 text-primary",
                        )}
                        title={`${event.subscription.name} — ${formatCurrency(event.subscription.price)}`}
                      >
                        <span className="hidden sm:inline">{event.subscription.name} · </span>
                        {event.kind === "trial"
                          ? "Trial"
                          : formatCurrency(event.subscription.price)}
                      </Link>
                    ))}
                    {dayEvents.length > 2 && (
                      <p className="ps-1 text-[9px] text-muted-foreground">
                        +{dayEvents.length - 2} more
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
