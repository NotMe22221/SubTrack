"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  CalendarClock,
  CircleDollarSign,
  CreditCard,
  Lightbulb,
  Plus,
  ReceiptText,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { format, differenceInCalendarDays } from "date-fns";
import { useApp } from "@/components/providers/app-provider";
import { SpendingAreaChart } from "@/components/charts/spending-area-chart";
import { SubscriptionMark } from "@/components/subscription-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  categoryBreakdown,
  formatCurrency,
  monthlyEquivalent,
  monthlySpendingSeries,
  savingsFromCanceled,
  totalMonthly,
  totalYearly,
  upcomingRenewals,
} from "@/lib/calculations";

export function DashboardPage() {
  const { subscriptions, preferences } = useApp();
  const monthly = totalMonthly(subscriptions);
  const yearly = totalYearly(subscriptions);
  const activeCount = subscriptions.filter(
    (subscription) =>
      subscription.status === "active" || subscription.status === "trial",
  ).length;
  const upcoming = upcomingRenewals(subscriptions, 5);
  const thirtyDayPayments = upcomingRenewals(subscriptions, 100).filter(
    ({ date }) => differenceInCalendarDays(date, new Date()) <= 30,
  );
  const upcomingTotal = thirtyDayPayments.reduce(
    (sum, item) => sum + item.subscription.price,
    0,
  );
  const remaining = preferences.monthlyBudget - monthly;
  const budgetPercent =
    preferences.monthlyBudget > 0
      ? Math.min(100, (monthly / preferences.monthlyBudget) * 100)
      : 0;
  const savings = savingsFromCanceled(subscriptions);
  const series = monthlySpendingSeries(subscriptions);
  const categories = categoryBreakdown(subscriptions);
  const topCategory = categories[0];
  const mostExpensive = subscriptions
    .filter(
      (subscription) =>
        subscription.status === "active" || subscription.status === "trial",
    )
    .sort(
      (a, b) =>
        monthlyEquivalent(b.price, b.billingFrequency, b.customIntervalDays) -
        monthlyEquivalent(a.price, a.billingFrequency, a.customIntervalDays),
    )[0];

  const stats = [
    {
      label: "Monthly cost",
      value: formatCurrency(monthly, preferences.defaultCurrency),
      detail: `${formatCurrency(yearly)} yearly`,
      icon: Wallet,
    },
    {
      label: "Yearly estimate",
      value: formatCurrency(yearly, preferences.defaultCurrency),
      detail: "At your current run rate",
      icon: TrendingUp,
    },
    {
      label: "Active subscriptions",
      value: String(activeCount),
      detail: `${subscriptions.filter((item) => item.status === "trial").length} in trial`,
      icon: CreditCard,
    },
    {
      label: "Upcoming payments",
      value: formatCurrency(upcomingTotal, preferences.defaultCurrency),
      detail: `${thirtyDayPayments.length} in the next 30 days`,
      icon: CalendarClock,
    },
    {
      label: "Remaining budget",
      value: formatCurrency(Math.max(remaining, 0), preferences.defaultCurrency),
      detail:
        remaining >= 0
          ? `${Math.round(100 - budgetPercent)}% still available`
          : `${formatCurrency(Math.abs(remaining))} over budget`,
      icon: ReceiptText,
    },
    {
      label: "Cancellation savings",
      value: formatCurrency(savings, preferences.defaultCurrency),
      detail: "Kept since canceling",
      icon: CircleDollarSign,
    },
  ];

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-muted-foreground">
            {format(new Date(), "EEEE, MMMM d")}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Good {new Date().getHours() < 12 ? "morning" : "afternoon"},{" "}
            {preferences.fullName.split(" ")[0] || "there"}.
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Here’s what your subscriptions are doing this month.
          </p>
        </div>
        <Link href="/subscriptions/new">
          <Button className="w-full sm:w-auto">
            <Plus />
            Add subscription
          </Button>
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="gap-0 py-0">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                <span className="flex size-8 items-center justify-center rounded-xl bg-primary/9 text-primary">
                  <stat.icon className="size-4" />
                </span>
              </div>
              <p className="metric-number mt-4 text-2xl font-semibold">{stat.value}</p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.55fr_0.85fr]">
        <Card>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Spending trend</CardTitle>
              <CardDescription>Monthly equivalent across the last six months</CardDescription>
            </div>
            <Badge variant="secondary">6 months</Badge>
          </CardHeader>
          <CardContent>
            <SpendingAreaChart data={series} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Monthly budget</CardTitle>
            <CardDescription>
              {formatCurrency(monthly)} of {formatCurrency(preferences.monthlyBudget)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-3 flex items-end justify-between">
              <p className="metric-number text-3xl font-semibold">
                {Math.round(budgetPercent)}%
              </p>
              <p className={remaining >= 0 ? "text-xs text-emerald-600" : "text-xs text-destructive"}>
                {remaining >= 0 ? "On track" : "Over budget"}
              </p>
            </div>
            <Progress value={budgetPercent} />
            <div className="mt-6 rounded-2xl bg-muted/65 p-4">
              <div className="flex items-start gap-3">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-amber-500" />
                <p className="text-sm leading-6 text-muted-foreground">
                  {remaining >= 0
                    ? `You have ${formatCurrency(remaining)} left before reaching your monthly limit.`
                    : `Reducing monthly costs by ${formatCurrency(Math.abs(remaining))} will bring you back on plan.`}
                </p>
              </div>
            </div>
            <Link
              href="/settings"
              className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Adjust budget <ArrowRight className="size-3.5" />
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Next renewals</CardTitle>
              <CardDescription>Your five closest scheduled payments</CardDescription>
            </div>
            <Link href="/calendar">
              <Button variant="ghost" size="sm">
                View calendar
                <ArrowRight />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-1">
            {upcoming.map(({ subscription, date }) => (
              <Link
                key={subscription.id}
                href={`/subscriptions/${subscription.id}`}
                className="flex items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-muted/70"
              >
                <SubscriptionMark name={subscription.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{subscription.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(date, "EEE, MMM d")} · {subscription.category}
                  </p>
                </div>
                <div className="text-end">
                  <p className="metric-number text-sm font-semibold">
                    {formatCurrency(subscription.price, subscription.currency)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    in {Math.max(0, differenceInCalendarDays(date, new Date()))} days
                  </p>
                </div>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Spending insights</CardTitle>
            <CardDescription>Calculated from your current subscriptions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {topCategory && (
              <div className="flex gap-3 rounded-xl border p-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600">
                  <Wallet className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">Largest category</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {topCategory.category} accounts for{" "}
                    {monthly > 0 ? Math.round((topCategory.total / monthly) * 100) : 0}%
                    of monthly spend ({formatCurrency(topCategory.total)}).
                  </p>
                </div>
              </div>
            )}
            {mostExpensive && (
              <div className="flex gap-3 rounded-xl border p-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <ArrowDownRight className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">Highest monthly impact</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    {mostExpensive.name} contributes{" "}
                    {formatCurrency(
                      monthlyEquivalent(
                        mostExpensive.price,
                        mostExpensive.billingFrequency,
                        mostExpensive.customIntervalDays,
                      ),
                    )}{" "}
                    per month.
                  </p>
                </div>
              </div>
            )}
            <div className="flex gap-3 rounded-xl border p-3.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                <CircleDollarSign className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium">Savings momentum</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Canceled plans have kept {formatCurrency(savings)} in your pocket
                  so far.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
