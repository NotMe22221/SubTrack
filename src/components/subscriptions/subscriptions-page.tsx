"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Plus, CreditCard, SlidersHorizontal } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { SubscriptionActions } from "@/components/subscriptions/subscription-actions";
import { SubscriptionMark } from "@/components/subscription-mark";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  categories,
  subscriptionStatuses,
  type Category,
  type SubscriptionStatus,
} from "@/lib/types";
import {
  formatCurrency,
  frequencyLabel,
  monthlyEquivalent,
} from "@/lib/calculations";
import { format, parseISO } from "date-fns";
import { cn } from "@/lib/utils";

const statusStyles: Record<SubscriptionStatus, string> = {
  active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  trial: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
  paused: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
  canceled: "bg-muted text-muted-foreground",
};

export function SubscriptionsPage() {
  const { subscriptions } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<SubscriptionStatus | "all">("all");
  const [category, setCategory] = useState<Category | "all">("all");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return subscriptions.filter(
      (subscription) =>
        (!normalized ||
          subscription.name.toLowerCase().includes(normalized) ||
          subscription.category.toLowerCase().includes(normalized)) &&
        (status === "all" || subscription.status === status) &&
        (category === "all" || subscription.category === category),
    );
  }, [category, query, status, subscriptions]);

  return (
    <div>
      <PageHeader
        eyebrow="Recurring spend"
        title="Subscriptions"
        description={`${subscriptions.length} plans tracked across active, trial, paused, and canceled services.`}
        action={
          <Link href="/subscriptions/new">
            <Button className="w-full sm:w-auto">
              <Plus />
              Add subscription
            </Button>
          </Link>
        }
      />

      <Card className="mb-5">
        <CardContent className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search subscriptions or categories…"
              className="h-10 ps-9"
              aria-label="Search subscriptions"
            />
          </div>
          <div className="flex gap-2">
            <Select
              value={status}
              onValueChange={(value) => setStatus(value as SubscriptionStatus | "all")}
            >
              <SelectTrigger className="h-10 flex-1 lg:w-40">
                <SlidersHorizontal className="size-3.5" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {subscriptionStatuses.map((item) => (
                  <SelectItem key={item} value={item}>
                    <span className="capitalize">{item}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={category}
              onValueChange={(value) => setCategory(value as Category | "all")}
            >
              <SelectTrigger className="h-10 flex-1 lg:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-16 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <CreditCard className="size-5" />
            </span>
            <h2 className="mt-4 font-semibold">No subscriptions found</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Try changing the filters, or add a new subscription to start tracking it.
            </p>
            <Button
              variant="outline"
              className="mt-5"
              onClick={() => {
                setQuery("");
                setStatus("all");
                setCategory("all");
              }}
            >
              Clear filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden overflow-hidden py-0 md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subscription</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Billing</TableHead>
                  <TableHead>Next renewal</TableHead>
                  <TableHead className="text-right">Monthly impact</TableHead>
                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((subscription) => (
                  <TableRow key={subscription.id}>
                    <TableCell>
                      <Link
                        href={`/subscriptions/${subscription.id}`}
                        className="flex items-center gap-3"
                      >
                        <SubscriptionMark name={subscription.name} />
                        <div>
                          <p className="font-medium hover:text-primary">
                            {subscription.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {subscription.category}
                          </p>
                        </div>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className={cn("capitalize", statusStyles[subscription.status])}
                      >
                        {subscription.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="metric-number text-sm font-medium">
                        {formatCurrency(subscription.price, subscription.currency)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {frequencyLabel(subscription.billingFrequency)}
                      </p>
                    </TableCell>
                    <TableCell className="text-sm">
                      {format(parseISO(subscription.renewalDate), "MMM d, yyyy")}
                    </TableCell>
                    <TableCell className="metric-number text-right font-medium">
                      {formatCurrency(
                        monthlyEquivalent(
                          subscription.price,
                          subscription.billingFrequency,
                          subscription.customIntervalDays,
                        ),
                        subscription.currency,
                      )}
                    </TableCell>
                    <TableCell>
                      <SubscriptionActions subscription={subscription} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          <div className="grid gap-3 md:hidden">
            {filtered.map((subscription) => (
              <Card key={subscription.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <SubscriptionMark name={subscription.name} />
                    <Link
                      href={`/subscriptions/${subscription.id}`}
                      className="min-w-0 flex-1"
                    >
                      <p className="truncate font-medium">{subscription.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {subscription.category}
                      </p>
                    </Link>
                    <SubscriptionActions subscription={subscription} />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 border-t pt-3 text-xs">
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <p className="mt-1 capitalize">{subscription.status}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Renews</p>
                      <p className="mt-1">
                        {format(parseISO(subscription.renewalDate), "MMM d")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-muted-foreground">Monthly</p>
                      <p className="metric-number mt-1 font-medium">
                        {formatCurrency(
                          monthlyEquivalent(
                            subscription.price,
                            subscription.billingFrequency,
                            subscription.customIntervalDays,
                          ),
                        )}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
