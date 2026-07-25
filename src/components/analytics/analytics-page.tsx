"use client";

import { ArrowUpRight, CircleDollarSign, Gauge, Trophy } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { SpendingAreaChart } from "@/components/charts/spending-area-chart";
import {
  CategoryDonutChart,
  categoryChartColors,
} from "@/components/charts/category-donut-chart";
import { SubscriptionBarChart } from "@/components/charts/subscription-bar-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  categoryBreakdown,
  formatCurrency,
  monthlyEquivalent,
  monthlySpendingSeries,
  savingsFromCanceled,
  totalMonthly,
  totalYearly,
} from "@/lib/calculations";

export function AnalyticsPage() {
  const { subscriptions, preferences } = useApp();
  const monthly = totalMonthly(subscriptions);
  const yearly = totalYearly(subscriptions);
  const savings = savingsFromCanceled(subscriptions);
  const series = monthlySpendingSeries(subscriptions, 12);
  const categories = categoryBreakdown(subscriptions);
  const mostExpensive = subscriptions
    .filter((item) => item.status === "active" || item.status === "trial")
    .map((item) => ({
      name: item.name.length > 14 ? `${item.name.slice(0, 12)}…` : item.name,
      monthly: Number(
        monthlyEquivalent(
          item.price,
          item.billingFrequency,
          item.customIntervalDays,
        ).toFixed(2),
      ),
    }))
    .sort((a, b) => b.monthly - a.monthly)
    .slice(0, 6);
  const budgetUsage =
    preferences.monthlyBudget > 0
      ? (monthly / preferences.monthlyBudget) * 100
      : 0;
  const priorMonth = series.at(-2)?.total ?? monthly;
  const delta = priorMonth > 0 ? ((monthly - priorMonth) / priorMonth) * 100 : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Trends & drivers"
        title="Analytics"
        description="Understand where recurring costs come from and how they change over time."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Annual projection",
            value: formatCurrency(yearly),
            detail: `${delta >= 0 ? "+" : ""}${delta.toFixed(1)}% vs prior month`,
            icon: ArrowUpRight,
          },
          {
            label: "Budget usage",
            value: `${Math.round(budgetUsage)}%`,
            detail: `${formatCurrency(monthly)} of ${formatCurrency(preferences.monthlyBudget)}`,
            icon: Gauge,
          },
          {
            label: "Largest category",
            value: categories[0]?.category ?? "—",
            detail: categories[0] ? formatCurrency(categories[0].total) + " monthly" : "No active spend",
            icon: Trophy,
          },
          {
            label: "Cancellation savings",
            value: formatCurrency(savings),
            detail: "Total retained to date",
            icon: CircleDollarSign,
          },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                <item.icon className="size-4 text-primary" />
              </div>
              <p className="metric-number mt-4 truncate text-xl font-semibold">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.detail}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_0.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Spending over time</CardTitle>
            <CardDescription>Monthly equivalent across the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <SpendingAreaChart data={series} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Budget usage</CardTitle>
            <CardDescription>Your active monthly cost against the current target</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <p className="metric-number text-4xl font-semibold">
                {Math.round(budgetUsage)}%
              </p>
              <p className="text-sm text-muted-foreground">
                {formatCurrency(Math.max(preferences.monthlyBudget - monthly, 0))} left
              </p>
            </div>
            <Progress value={Math.min(budgetUsage, 100)} className="mt-5" />
            <div className="mt-6 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active monthly cost</span>
                <span className="metric-number font-medium">{formatCurrency(monthly)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Monthly budget</span>
                <span className="metric-number font-medium">
                  {formatCurrency(preferences.monthlyBudget)}
                </span>
              </div>
              <div className="flex justify-between border-t pt-2">
                <span className="text-muted-foreground">Annualized headroom</span>
                <span className="metric-number font-medium">
                  {formatCurrency(
                    Math.max(preferences.monthlyBudget * 12 - yearly, 0),
                  )}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spending by category</CardTitle>
            <CardDescription>Share of active monthly equivalents</CardDescription>
          </CardHeader>
          <CardContent className="grid items-center gap-4 sm:grid-cols-[0.9fr_1.1fr]">
            <CategoryDonutChart data={categories} />
            <div className="space-y-3">
              {categories.slice(0, 6).map((item, index) => (
                <div key={item.category} className="flex items-center gap-2.5 text-sm">
                  <span
                    className="size-2.5 rounded-full"
                    style={{
                      background: categoryChartColors[index % categoryChartColors.length],
                    }}
                  />
                  <span className="min-w-0 flex-1 truncate text-muted-foreground">
                    {item.category}
                  </span>
                  <span className="metric-number font-medium">
                    {formatCurrency(item.total)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Most expensive subscriptions</CardTitle>
            <CardDescription>Ranked by normalized monthly cost</CardDescription>
          </CardHeader>
          <CardContent>
            <SubscriptionBarChart data={mostExpensive} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
