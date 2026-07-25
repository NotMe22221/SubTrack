import { addDays, subMonths, format } from "date-fns";
import type {
  PaymentMethod,
  Subscription,
  UserPreferences,
} from "@/lib/types";

const dateString = (date: Date): string => format(date, "yyyy-MM-dd");

export function createDemoSubscriptions(now = new Date()): Subscription[] {
  const rows = [
    ["Netflix", "Entertainment", 22.99, "monthly", 3, "Visa •••• 4242", "https://netflix.com"],
    ["Spotify", "Music", 11.99, "monthly", 8, "Visa •••• 4242", "https://spotify.com"],
    ["ChatGPT Plus", "Software", 20, "monthly", 13, "Mastercard •••• 8821", "https://chatgpt.com"],
    ["Adobe Creative Cloud", "Design", 59.99, "monthly", 18, "Mastercard •••• 8821", "https://adobe.com"],
    ["Google One", "Cloud Storage", 19.99, "monthly", 21, "Visa •••• 4242", "https://one.google.com"],
    ["Amazon Prime", "Shopping", 139, "yearly", 34, "Visa •••• 4242", "https://amazon.com/prime"],
    ["Discord Nitro", "Gaming", 99.99, "yearly", 52, "PayPal", "https://discord.com/nitro"],
    ["Canva Pro", "Design", 14.99, "monthly", 6, "Mastercard •••• 8821", "https://canva.com"],
    ["Xbox Game Pass", "Gaming", 19.99, "monthly", 11, "PayPal", "https://xbox.com/gamepass"],
    ["Equinox Gym", "Health & Fitness", 215, "monthly", 25, "Checking •••• 1840", "https://equinox.com"],
    ["MasterClass", "Education", 120, "yearly", 70, "Visa •••• 4242", "https://masterclass.com"],
    ["Dropbox Plus", "Cloud Storage", 19.99, "monthly", 2, "PayPal", "https://dropbox.com"],
  ] as const;

  return rows.map((row, index) => {
    const [name, category, price, billingFrequency, offset, paymentMethod, website] = row;
    const canceled = name === "MasterClass" || name === "Dropbox Plus";
    const trial = name === "Canva Pro";
    const createdAt = subMonths(now, 14 - index);
    const renewalDate = addDays(now, offset);

    return {
      id: `demo-${index + 1}`,
      name,
      category,
      price,
      currency: "USD",
      billingFrequency,
      customIntervalDays: null,
      startDate: dateString(createdAt),
      renewalDate: dateString(renewalDate),
      trialEndDate: trial ? dateString(addDays(now, 6)) : null,
      status: canceled ? "canceled" : trial ? "trial" : "active",
      paymentMethod,
      website,
      notes:
        name === "Adobe Creative Cloud"
          ? "Design plan used for freelance projects."
          : "",
      reminderDays: name === "Amazon Prime" ? 14 : 3,
      canceledAt: canceled ? dateString(subMonths(now, name === "Dropbox Plus" ? 4 : 2)) : null,
      createdAt: createdAt.toISOString(),
      updatedAt: now.toISOString(),
    } satisfies Subscription;
  });
}

export const demoPaymentMethods: PaymentMethod[] = [
  {
    id: "pm-1",
    displayName: "Personal Visa",
    type: "credit_card",
    lastFour: "4242",
    isDefault: true,
  },
  {
    id: "pm-2",
    displayName: "Rewards Mastercard",
    type: "credit_card",
    lastFour: "8821",
    isDefault: false,
  },
  {
    id: "pm-3",
    displayName: "PayPal",
    type: "paypal",
    lastFour: null,
    isDefault: false,
  },
];

export const defaultPreferences: UserPreferences = {
  fullName: "Alex Morgan",
  email: "alex@example.com",
  monthlyBudget: 500,
  defaultCurrency: "USD",
  renewalReminders: true,
  trialReminders: true,
  weeklyDigest: false,
};
