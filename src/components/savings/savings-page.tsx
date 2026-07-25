"use client";

import Link from "next/link";
import {
  ArrowRight,
  CircleDollarSign,
  PiggyBank,
  RotateCcw,
  TrendingDown,
} from "lucide-react";
import { format, parseISO, startOfMonth, subMonths, isAfter, isEqual } from "date-fns";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { SubscriptionMark } from "@/components/subscription-mark";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatCurrency,
  monthlyEquivalent,
  savingsFromCanceled,
} from "@/lib/calculations";

export function SavingsPage() {
  const { subscriptions, setSubscriptionStatus } = useApp();
  const canceled = subscriptions.filter(
    (subscription) => subscription.status === "canceled",
  );
  const monthlySaved = canceled.reduce(
    (sum, subscription) =>
      sum +
      monthlyEquivalent(
        subscription.price,
        subscription.billingFrequency,
        subscription.customIntervalDays,
      ),
    0,
  );
  const savedToDate = savingsFromCanceled(subscriptions);

  const timeline = Array.from({ length: 6 }, (_, index) => {
    const month = subMonths(startOfMonth(new Date()), 5 - index);
    const total = canceled
      .filter((subscription) => {
        if (!subscription.canceledAt) return false;
        const date = startOfMonth(parseISO(subscription.canceledAt));
        return isAfter(month, date) || isEqual(month, date);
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
    return { month: format(month, "MMM"), total };
  });
  const maxTimeline = Math.max(...timeline.map((item) => item.total), 1);

  const reactivate = async (id: string, name: string) => {
    await setSubscriptionStatus(id, "active");
    toast.success(`${name} reactivated`, {
      description: "It is included in your active monthly cost again.",
    });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Money retained"
        title="Savings"
        description="See the recurring cost you removed—and the amount that has stayed in your pocket."
      />

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Saved to date",
            value: formatCurrency(savedToDate),
            detail: "Since your recorded cancellations",
            icon: PiggyBank,
          },
          {
            label: "Monthly cost avoided",
            value: formatCurrency(monthlySaved),
            detail: `${formatCurrency(monthlySaved * 12)} annualized`,
            icon: TrendingDown,
          },
          {
            label: "Subscriptions canceled",
            value: String(canceled.length),
            detail: "Plans no longer billing",
            icon: CircleDollarSign,
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <item.icon className="size-4 text-emerald-600" />
              </div>
              <p className="metric-number mt-4 text-2xl font-semibold">{item.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader>
            <CardTitle>Savings momentum</CardTitle>
            <CardDescription>Monthly recurring cost avoided over six months</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex h-56 items-end gap-3 border-b pb-2">
              {timeline.map((item) => (
                <div key={item.month} className="flex h-full flex-1 flex-col justify-end">
                  <p className="metric-number mb-2 hidden text-center text-[10px] text-muted-foreground sm:block">
                    {formatCurrency(item.total)}
                  </p>
                  <div
                    className="min-h-1 rounded-t-lg bg-emerald-500/75"
                    style={{ height: `${(item.total / maxTimeline) * 82}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-2 flex gap-3">
              {timeline.map((item) => (
                <p key={item.month} className="flex-1 text-center text-xs text-muted-foreground">
                  {item.month}
                </p>
              ))}
            </div>
            <div className="mt-6 rounded-2xl bg-emerald-500/8 p-4 text-sm leading-6 text-emerald-800 dark:text-emerald-300">
              At this pace, canceled subscriptions will keep{" "}
              <strong>{formatCurrency(monthlySaved * 12)}</strong> from being spent
              over the next year.
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Canceled subscriptions</CardTitle>
              <CardDescription>The plans contributing to your savings</CardDescription>
            </div>
            <Link href="/subscriptions">
              <Button variant="ghost" size="sm">
                View all <ArrowRight />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {canceled.length === 0 ? (
              <div className="py-12 text-center">
                <PiggyBank className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-3 text-sm font-medium">No canceled plans yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Canceled subscriptions will appear here with real savings totals.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {canceled.map((subscription) => {
                  const avoided = monthlyEquivalent(
                    subscription.price,
                    subscription.billingFrequency,
                    subscription.customIntervalDays,
                  );
                  return (
                    <div
                      key={subscription.id}
                      className="flex items-center gap-3 rounded-xl border p-3"
                    >
                      <SubscriptionMark name={subscription.name} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {subscription.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Canceled{" "}
                          {subscription.canceledAt
                            ? format(parseISO(subscription.canceledAt), "MMM d, yyyy")
                            : "recently"}
                        </p>
                      </div>
                      <div className="text-end">
                        <p className="metric-number text-sm font-semibold text-emerald-600">
                          +{formatCurrency(avoided)}
                        </p>
                        <p className="text-[10px] text-muted-foreground">saved / month</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Reactivate ${subscription.name}`}
                        onClick={() => void reactivate(subscription.id, subscription.name)}
                      >
                        <RotateCcw />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
