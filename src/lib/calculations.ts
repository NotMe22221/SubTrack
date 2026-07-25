import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isAfter,
  isBefore,
  isEqual,
  parseISO,
  startOfMonth,
} from "date-fns";
import type {
  AppNotification,
  BillingFrequency,
  Subscription,
} from "@/lib/types";

const MONTHS_PER_YEAR = 12;
const WEEKS_PER_YEAR = 52;

export function monthlyEquivalent(
  price: number,
  frequency: BillingFrequency,
  customIntervalDays: number | null = null,
): number {
  switch (frequency) {
    case "weekly":
      return (price * WEEKS_PER_YEAR) / MONTHS_PER_YEAR;
    case "monthly":
      return price;
    case "quarterly":
      return price / 3;
    case "semiannual":
      return price / 6;
    case "yearly":
      return price / MONTHS_PER_YEAR;
    case "custom":
      return customIntervalDays && customIntervalDays > 0
        ? (price * 365) / customIntervalDays / MONTHS_PER_YEAR
        : price;
  }
}

export function yearlyEquivalent(
  price: number,
  frequency: BillingFrequency,
  customIntervalDays: number | null = null,
): number {
  return monthlyEquivalent(price, frequency, customIntervalDays) * 12;
}

export function isCosting(status: Subscription["status"]): boolean {
  return status === "active" || status === "trial";
}

export function totalMonthly(subscriptions: Subscription[]): number {
  return subscriptions
    .filter((subscription) => isCosting(subscription.status))
    .reduce(
      (sum, subscription) =>
        sum +
        monthlyEquivalent(
          subscription.price,
          subscription.billingFrequency,
          subscription.customIntervalDays,
        ),
      0,
    );
}

export function totalYearly(subscriptions: Subscription[]): number {
  return totalMonthly(subscriptions) * 12;
}

export function savingsFromCanceled(
  subscriptions: Subscription[],
  now = new Date(),
): number {
  return subscriptions
    .filter(
      (subscription) =>
        subscription.status === "canceled" && subscription.canceledAt,
    )
    .reduce((sum, subscription) => {
      const canceledAt = parseISO(subscription.canceledAt ?? subscription.updatedAt);
      const months = Math.max(
        1,
        differenceInCalendarDays(now, canceledAt) / 30.4375,
      );
      return (
        sum +
        monthlyEquivalent(
          subscription.price,
          subscription.billingFrequency,
          subscription.customIntervalDays,
        ) *
          months
      );
    }, 0);
}

export function nextOccurrence(
  subscription: Subscription,
  after = new Date(),
): Date {
  let date = parseISO(subscription.renewalDate);
  let guard = 0;

  while (isBefore(date, after) && guard < 500) {
    switch (subscription.billingFrequency) {
      case "weekly":
        date = addWeeks(date, 1);
        break;
      case "monthly":
        date = addMonths(date, 1);
        break;
      case "quarterly":
        date = addMonths(date, 3);
        break;
      case "semiannual":
        date = addMonths(date, 6);
        break;
      case "yearly":
        date = addYears(date, 1);
        break;
      case "custom":
        date = addDays(date, subscription.customIntervalDays ?? 30);
        break;
    }
    guard += 1;
  }

  return date;
}

function advanceOccurrence(subscription: Subscription, date: Date): Date {
  switch (subscription.billingFrequency) {
    case "weekly":
      return addWeeks(date, 1);
    case "monthly":
      return addMonths(date, 1);
    case "quarterly":
      return addMonths(date, 3);
    case "semiannual":
      return addMonths(date, 6);
    case "yearly":
      return addYears(date, 1);
    case "custom":
      return addDays(date, subscription.customIntervalDays ?? 30);
  }
}

export function upcomingRenewals(
  subscriptions: Subscription[],
  count = 5,
  now = new Date(),
): Array<{ subscription: Subscription; date: Date }> {
  return subscriptions
    .filter((subscription) => isCosting(subscription.status))
    .map((subscription) => ({
      subscription,
      date: nextOccurrence(subscription, now),
    }))
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, count);
}

export function monthlySpendingSeries(
  subscriptions: Subscription[],
  monthCount = 6,
  now = new Date(),
): Array<{ month: string; total: number }> {
  return Array.from({ length: monthCount }, (_, index) => {
    const monthDate = addMonths(startOfMonth(now), index - (monthCount - 1));
    const monthEnd = endOfMonth(monthDate);
    const total = subscriptions
      .filter((subscription) => {
        const started = parseISO(subscription.startDate);
        const canceled = subscription.canceledAt
          ? parseISO(subscription.canceledAt)
          : null;
        return (
          !isAfter(started, monthEnd) &&
          (!canceled || isAfter(canceled, startOfMonth(monthDate)))
        );
      })
      .reduce(
        (sum, subscription) =>
          sum +
          monthlyEquivalent(
            subscription.price,
            subscription.billingFrequency,
            subscription.customIntervalDays,
          ),
        0,
      );

    return { month: format(monthDate, "MMM"), total: Number(total.toFixed(2)) };
  });
}

export function categoryBreakdown(
  subscriptions: Subscription[],
): Array<{ category: string; total: number }> {
  const totals = new Map<string, number>();
  subscriptions
    .filter((subscription) => isCosting(subscription.status))
    .forEach((subscription) => {
      const amount = monthlyEquivalent(
        subscription.price,
        subscription.billingFrequency,
        subscription.customIntervalDays,
      );
      totals.set(
        subscription.category,
        (totals.get(subscription.category) ?? 0) + amount,
      );
    });

  return Array.from(totals, ([category, total]) => ({
    category,
    total: Number(total.toFixed(2)),
  })).sort((a, b) => b.total - a.total);
}

export function renewalEventsForMonth(
  subscriptions: Subscription[],
  month: Date,
): Array<{ subscription: Subscription; date: Date; kind: "renewal" | "trial" }> {
  const rangeStart = startOfMonth(month);
  const rangeEnd = endOfMonth(month);
  const events: Array<{
    subscription: Subscription;
    date: Date;
    kind: "renewal" | "trial";
  }> = [];

  subscriptions
    .filter((subscription) => isCosting(subscription.status))
    .forEach((subscription) => {
      let occurrence = nextOccurrence(subscription, rangeStart);
      let guard = 0;
      while (
        (isBefore(occurrence, rangeEnd) || isEqual(occurrence, rangeEnd)) &&
        guard < 10
      ) {
        events.push({ subscription, date: occurrence, kind: "renewal" });
        occurrence = advanceOccurrence(subscription, occurrence);
        guard += 1;
      }

      if (subscription.trialEndDate) {
        const trialDate = parseISO(subscription.trialEndDate);
        if (
          !isBefore(trialDate, rangeStart) &&
          !isAfter(trialDate, rangeEnd)
        ) {
          events.push({ subscription, date: trialDate, kind: "trial" });
        }
      }
    });

  return events.sort((a, b) => a.date.getTime() - b.date.getTime());
}

export function buildNotifications(
  subscriptions: Subscription[],
  readIds: string[],
  now = new Date(),
): AppNotification[] {
  const notifications: AppNotification[] = [];

  subscriptions
    .filter((subscription) => isCosting(subscription.status))
    .forEach((subscription) => {
      const renewal = nextOccurrence(subscription, now);
      const days = differenceInCalendarDays(renewal, now);
      if (days >= 0 && days <= Math.max(subscription.reminderDays, 30)) {
        const id = `renewal-${subscription.id}-${format(renewal, "yyyy-MM-dd")}`;
        notifications.push({
          id,
          subscriptionId: subscription.id,
          title: `${subscription.name} renews ${days === 0 ? "today" : `in ${days} day${days === 1 ? "" : "s"}`}`,
          body: `${subscription.currency} ${subscription.price.toFixed(2)} is scheduled for ${format(renewal, "MMM d, yyyy")}.`,
          dueDate: format(renewal, "yyyy-MM-dd"),
          read: readIds.includes(id),
          kind: "renewal",
        });
      }

      if (subscription.trialEndDate) {
        const trialDate = parseISO(subscription.trialEndDate);
        const trialDays = differenceInCalendarDays(trialDate, now);
        if (trialDays >= 0 && trialDays <= 14) {
          const id = `trial-${subscription.id}-${subscription.trialEndDate}`;
          notifications.push({
            id,
            subscriptionId: subscription.id,
            title: `${subscription.name} trial ends ${trialDays === 0 ? "today" : `in ${trialDays} day${trialDays === 1 ? "" : "s"}`}`,
            body: `Review the trial before billing starts on ${format(trialDate, "MMM d, yyyy")}.`,
            dueDate: subscription.trialEndDate,
            read: readIds.includes(id),
            kind: "trial",
          });
        }
      }
    });

  return notifications.sort(
    (a, b) => parseISO(a.dueDate).getTime() - parseISO(b.dueDate).getTime(),
  );
}

export function formatCurrency(amount: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: amount >= 1000 ? 0 : 2,
  }).format(amount);
}

export function frequencyLabel(frequency: BillingFrequency): string {
  return {
    weekly: "Weekly",
    monthly: "Monthly",
    quarterly: "Every 3 months",
    semiannual: "Every 6 months",
    yearly: "Yearly",
    custom: "Custom",
  }[frequency];
}
