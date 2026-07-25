export const categories = [
  "Entertainment",
  "Music",
  "Software",
  "Cloud Storage",
  "Shopping",
  "Gaming",
  "Design",
  "Health & Fitness",
  "Education",
  "Other",
] as const;

export const currencies = ["USD", "EUR", "GBP", "CAD", "AUD"] as const;

export const billingFrequencies = [
  "weekly",
  "monthly",
  "quarterly",
  "semiannual",
  "yearly",
  "custom",
] as const;

export const subscriptionStatuses = [
  "active",
  "trial",
  "paused",
  "canceled",
] as const;

export type Category = (typeof categories)[number];
export type Currency = (typeof currencies)[number];
export type BillingFrequency = (typeof billingFrequencies)[number];
export type SubscriptionStatus = (typeof subscriptionStatuses)[number];

export interface Subscription {
  id: string;
  name: string;
  category: Category;
  price: number;
  currency: Currency;
  billingFrequency: BillingFrequency;
  customIntervalDays: number | null;
  startDate: string;
  renewalDate: string;
  trialEndDate: string | null;
  status: SubscriptionStatus;
  paymentMethod: string;
  website: string;
  notes: string;
  reminderDays: number;
  canceledAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentMethod {
  id: string;
  displayName: string;
  type: "credit_card" | "debit_card" | "paypal" | "bank" | "other";
  lastFour: string | null;
  isDefault: boolean;
}

export interface AppNotification {
  id: string;
  subscriptionId: string;
  title: string;
  body: string;
  dueDate: string;
  read: boolean;
  kind: "renewal" | "trial";
}

export interface UserPreferences {
  fullName: string;
  email: string;
  monthlyBudget: number;
  defaultCurrency: Currency;
  renewalReminders: boolean;
  trialReminders: boolean;
  weeklyDigest: boolean;
}

export interface SubscriptionInput {
  name: string;
  category: Category;
  price: number;
  currency: Currency;
  billingFrequency: BillingFrequency;
  customIntervalDays: number | null;
  startDate: string;
  renewalDate: string;
  trialEndDate: string | null;
  status: SubscriptionStatus;
  paymentMethod: string;
  website: string;
  notes: string;
  reminderDays: number;
}

export type AuthMode = "loading" | "demo" | "supabase" | "anonymous";
