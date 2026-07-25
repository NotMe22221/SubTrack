"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { ArrowLeft, Calculator, ExternalLink, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  billingFrequencies,
  categories,
  currencies,
  subscriptionStatuses,
  type Subscription,
  type SubscriptionInput,
} from "@/lib/types";
import {
  formatCurrency,
  frequencyLabel,
  monthlyEquivalent,
  yearlyEquivalent,
} from "@/lib/calculations";

const subscriptionSchema = z.object({
  name: z.string().trim().min(2, "Enter a subscription name").max(80),
  category: z.enum(categories),
  price: z.number().positive("Price must be greater than zero"),
  currency: z.enum(currencies),
  billingFrequency: z.enum(billingFrequencies),
  customIntervalDays: z.number().int().min(1).max(3650).nullable(),
  startDate: z.string().min(1, "Choose a start date"),
  renewalDate: z.string().min(1, "Choose a renewal date"),
  trialEndDate: z.string(),
  status: z.enum(subscriptionStatuses),
  paymentMethod: z.string().trim().max(80),
  website: z.union([z.literal(""), z.url("Enter a valid URL")]),
  notes: z.string().max(1000),
  reminderDays: z.number().int().min(0).max(90),
});

type SubscriptionFormValues = z.infer<typeof subscriptionSchema>;

interface SubscriptionFormProps {
  subscription?: Subscription;
}

function FormError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-destructive">{message}</p> : null;
}

export function SubscriptionForm({ subscription }: SubscriptionFormProps) {
  const { addSubscription, updateSubscription, paymentMethods } = useApp();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);
  const today = format(new Date(), "yyyy-MM-dd");
  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<SubscriptionFormValues>({
    resolver: zodResolver(subscriptionSchema),
    defaultValues: subscription
      ? {
          name: subscription.name,
          category: subscription.category,
          price: subscription.price,
          currency: subscription.currency,
          billingFrequency: subscription.billingFrequency,
          customIntervalDays: subscription.customIntervalDays ?? 30,
          startDate: subscription.startDate,
          renewalDate: subscription.renewalDate,
          trialEndDate: subscription.trialEndDate ?? "",
          status: subscription.status,
          paymentMethod: subscription.paymentMethod,
          website: subscription.website,
          notes: subscription.notes,
          reminderDays: subscription.reminderDays,
        }
      : {
          name: "",
          category: "Software",
          price: 9.99,
          currency: "USD",
          billingFrequency: "monthly",
          customIntervalDays: 30,
          startDate: today,
          renewalDate: today,
          trialEndDate: "",
          status: "active",
          paymentMethod: paymentMethods[0]
            ? `${paymentMethods[0].displayName}${paymentMethods[0].lastFour ? ` •••• ${paymentMethods[0].lastFour}` : ""}`
            : "",
          website: "",
          notes: "",
          reminderDays: 3,
        },
  });

  const [price, currency, frequency, customInterval, categoryValue, statusValue] =
    useWatch({
      control,
      name: [
        "price",
        "currency",
        "billingFrequency",
        "customIntervalDays",
        "category",
        "status",
      ],
    });
  const monthly = monthlyEquivalent(
    Number.isFinite(price) ? price : 0,
    frequency,
    customInterval,
  );
  const yearly = yearlyEquivalent(
    Number.isFinite(price) ? price : 0,
    frequency,
    customInterval,
  );

  const onSubmit = async (values: SubscriptionFormValues) => {
    setServerError(null);
    const input: SubscriptionInput = {
      ...values,
      customIntervalDays:
        values.billingFrequency === "custom" ? values.customIntervalDays : null,
      trialEndDate: values.trialEndDate || null,
    };

    try {
      const saved = subscription
        ? await updateSubscription(subscription.id, input)
        : await addSubscription(input);
      if (!saved) throw new Error("Subscription was not found.");
      toast.success(subscription ? "Subscription updated" : "Subscription added", {
        description: `${saved.name} is now included in your totals.`,
      });
      router.push(`/subscriptions/${saved.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try again.";
      setServerError(message);
      toast.error("Could not save subscription");
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <button
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        onClick={() => router.back()}
        type="button"
      >
        <ArrowLeft className="size-4" />
        Back
      </button>
      <PageHeader
        eyebrow={subscription ? "Edit subscription" : "New subscription"}
        title={subscription ? subscription.name : "Add a subscription"}
        description="Capture the billing details once. SubTrack will calculate the true monthly and yearly impact."
      />

      <form onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle>Subscription details</CardTitle>
                <CardDescription>The plan and what it costs.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="e.g. Netflix" {...register("name")} />
                  <FormError message={errors.name?.message} />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select
                    value={categoryValue}
                    onValueChange={(value) =>
                      setValue("category", value as SubscriptionFormValues["category"], {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <Select
                    value={statusValue}
                    onValueChange={(value) =>
                      setValue("status", value as SubscriptionFormValues["status"], {
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {subscriptionStatuses.map((status) => (
                        <SelectItem key={status} value={status}>
                          <span className="capitalize">{status}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price</Label>
                  <Input
                    id="price"
                    type="number"
                    min="0.01"
                    step="0.01"
                    {...register("price", { valueAsNumber: true })}
                  />
                  <FormError message={errors.price?.message} />
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select
                    value={currency}
                    onValueChange={(value) =>
                      setValue("currency", value as SubscriptionFormValues["currency"])
                    }
                  >
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Billing frequency</Label>
                  <Select
                    value={frequency}
                    onValueChange={(value) =>
                      setValue(
                        "billingFrequency",
                        value as SubscriptionFormValues["billingFrequency"],
                        { shouldValidate: true },
                      )
                    }
                  >
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {billingFrequencies.map((item) => (
                        <SelectItem key={item} value={item}>
                          {frequencyLabel(item)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {frequency === "custom" && (
                  <div className="space-y-2">
                    <Label htmlFor="customIntervalDays">Repeat every (days)</Label>
                    <Input
                      id="customIntervalDays"
                      type="number"
                      min="1"
                      {...register("customIntervalDays", { valueAsNumber: true })}
                    />
                    <FormError message={errors.customIntervalDays?.message} />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Dates & reminders</CardTitle>
                <CardDescription>When billing starts, renews, and needs your attention.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start date</Label>
                  <Input id="startDate" type="date" {...register("startDate")} />
                  <FormError message={errors.startDate?.message} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="renewalDate">Next renewal date</Label>
                  <Input id="renewalDate" type="date" {...register("renewalDate")} />
                  <FormError message={errors.renewalDate?.message} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="trialEndDate">Trial end date</Label>
                  <Input id="trialEndDate" type="date" {...register("trialEndDate")} />
                  <p className="text-xs text-muted-foreground">Optional</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reminderDays">Remind me (days before)</Label>
                  <Input
                    id="reminderDays"
                    type="number"
                    min="0"
                    max="90"
                    {...register("reminderDays", { valueAsNumber: true })}
                  />
                  <FormError message={errors.reminderDays?.message} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>More information</CardTitle>
                <CardDescription>Helpful context without sensitive payment data.</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment method</Label>
                  <Input
                    id="paymentMethod"
                    placeholder="e.g. Personal Visa •••• 4242"
                    {...register("paymentMethod")}
                  />
                  <p className="text-xs text-muted-foreground">
                    Store only a label and optional last four digits—never a full card
                    number or CVV.
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">Website</Label>
                  <div className="relative">
                    <Input
                      id="website"
                      type="url"
                      placeholder="https://example.com"
                      className="pe-9"
                      {...register("website")}
                    />
                    <ExternalLink className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                  <FormError message={errors.website?.message} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Textarea
                    id="notes"
                    rows={4}
                    placeholder="Plan details, cancellation terms, account owner…"
                    {...register("notes")}
                  />
                  <FormError message={errors.notes?.message} />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            <Card className="sticky top-24">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Calculator className="size-4 text-primary" />
                  <CardTitle>Cost equivalent</CardTitle>
                </div>
                <CardDescription>Calculated from the billing schedule.</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="rounded-2xl bg-muted/65 p-4">
                  <p className="text-xs text-muted-foreground">Monthly</p>
                  <p className="metric-number mt-1 text-2xl font-semibold">
                    {formatCurrency(monthly, currency)}
                  </p>
                  <div className="my-4 h-px bg-border" />
                  <p className="text-xs text-muted-foreground">Yearly</p>
                  <p className="metric-number mt-1 text-xl font-semibold">
                    {formatCurrency(yearly, currency)}
                  </p>
                </div>

                {serverError && (
                  <Alert variant="destructive" className="mt-4">
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="mt-5 w-full" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin" /> : <Save />}
                  {subscription ? "Save changes" : "Add subscription"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  className="mt-2 w-full"
                  onClick={() => router.back()}
                >
                  Cancel
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
