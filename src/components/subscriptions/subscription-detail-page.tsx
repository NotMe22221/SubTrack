"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bell,
  CalendarDays,
  CreditCard,
  ExternalLink,
  FileText,
  Pencil,
  Receipt,
  RotateCcw,
} from "lucide-react";
import { format, parseISO } from "date-fns";
import { useApp } from "@/components/providers/app-provider";
import { SubscriptionActions } from "@/components/subscriptions/subscription-actions";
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
import {
  formatCurrency,
  frequencyLabel,
  monthlyEquivalent,
  nextOccurrence,
  yearlyEquivalent,
} from "@/lib/calculations";

interface SubscriptionDetailPageProps {
  id: string;
}

export function SubscriptionDetailPage({ id }: SubscriptionDetailPageProps) {
  const { subscriptions } = useApp();
  const router = useRouter();
  const subscription = subscriptions.find((item) => item.id === id);

  if (!subscription) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center py-16 text-center">
          <Receipt className="size-8 text-muted-foreground" />
          <h1 className="mt-4 text-lg font-semibold">Subscription not found</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            It may have been deleted or belongs to another account.
          </p>
          <Link href="/subscriptions" className="mt-5">
            <Button variant="outline">Back to subscriptions</Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  const monthly = monthlyEquivalent(
    subscription.price,
    subscription.billingFrequency,
    subscription.customIntervalDays,
  );
  const yearly = yearlyEquivalent(
    subscription.price,
    subscription.billingFrequency,
    subscription.customIntervalDays,
  );
  const nextRenewal = nextOccurrence(subscription);

  const details = [
    {
      label: "Billing frequency",
      value: frequencyLabel(subscription.billingFrequency),
      icon: RotateCcw,
    },
    {
      label: "Next renewal",
      value: format(nextRenewal, "MMMM d, yyyy"),
      icon: CalendarDays,
    },
    {
      label: "Payment method",
      value: subscription.paymentMethod || "Not set",
      icon: CreditCard,
    },
    {
      label: "Reminder",
      value: `${subscription.reminderDays} days before`,
      icon: Bell,
    },
  ];

  return (
    <div>
      <button
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => router.push("/subscriptions")}
        type="button"
      >
        <ArrowLeft className="size-4" />
        All subscriptions
      </button>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="flex items-center gap-4">
          <SubscriptionMark name={subscription.name} className="size-14 rounded-2xl text-lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                {subscription.name}
              </h1>
              <Badge variant="secondary" className="capitalize">
                {subscription.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              {subscription.category} · Started{" "}
              {format(parseISO(subscription.startDate), "MMM d, yyyy")}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Link href={`/subscriptions/${subscription.id}/edit`}>
            <Button variant="outline">
              <Pencil />
              Edit
            </Button>
          </Link>
          <SubscriptionActions subscription={subscription} afterDelete="/subscriptions" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Current charge", formatCurrency(subscription.price, subscription.currency)],
          ["Monthly equivalent", formatCurrency(monthly, subscription.currency)],
          ["Yearly equivalent", formatCurrency(yearly, subscription.currency)],
        ].map(([label, value]) => (
          <Card key={label}>
            <CardContent className="p-5">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="metric-number mt-2 text-2xl font-semibold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.72fr]">
        <Card>
          <CardHeader>
            <CardTitle>Billing details</CardTitle>
            <CardDescription>The schedule and payment reference for this plan.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {details.map((detail) => (
              <div key={detail.label} className="flex gap-3 rounded-xl border p-4">
                <detail.icon className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">{detail.label}</p>
                  <p className="mt-1 text-sm font-medium">{detail.value}</p>
                </div>
              </div>
            ))}
            {subscription.trialEndDate && (
              <div className="flex gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 sm:col-span-2">
                <CalendarDays className="mt-0.5 size-4 shrink-0 text-blue-600" />
                <div>
                  <p className="text-xs text-muted-foreground">Free trial ends</p>
                  <p className="mt-1 text-sm font-medium">
                    {format(parseISO(subscription.trialEndDate), "MMMM d, yyyy")}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>Links & notes</CardTitle>
            </CardHeader>
            <CardContent>
              {subscription.website ? (
                <a
                  href={subscription.website}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-xl border p-3 text-sm font-medium hover:bg-muted"
                >
                  Manage subscription
                  <ExternalLink className="size-4 text-muted-foreground" />
                </a>
              ) : (
                <p className="text-sm text-muted-foreground">No website added.</p>
              )}
              <div className="mt-4 flex gap-3">
                <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                  {subscription.notes || "No notes yet."}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
