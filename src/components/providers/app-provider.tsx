"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { buildNotifications } from "@/lib/calculations";
import {
  createDemoSubscriptions,
  defaultPreferences,
  demoPaymentMethods,
} from "@/lib/demo-data";
import { getSupabaseBrowserClient, hasSupabaseConfig } from "@/lib/supabase/client";
import type {
  AppNotification,
  AuthMode,
  PaymentMethod,
  Subscription,
  SubscriptionInput,
  SubscriptionStatus,
  UserPreferences,
} from "@/lib/types";

const STORAGE = {
  session: "subtrack-demo-session",
  subscriptions: "subtrack-demo-subscriptions",
  preferences: "subtrack-demo-preferences",
  paymentMethods: "subtrack-demo-payment-methods",
  readNotifications: "subtrack-demo-read-notifications",
} as const;

interface AuthResult {
  error: string | null;
}

interface AppContextValue {
  authMode: AuthMode;
  isLoading: boolean;
  user: User | null;
  subscriptions: Subscription[];
  paymentMethods: PaymentMethod[];
  preferences: UserPreferences;
  notifications: AppNotification[];
  enterDemo: () => void;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string) => Promise<AuthResult>;
  resetPassword: (email: string) => Promise<AuthResult>;
  updatePassword: (password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  addSubscription: (input: SubscriptionInput) => Promise<Subscription>;
  updateSubscription: (
    id: string,
    input: SubscriptionInput,
  ) => Promise<Subscription | null>;
  setSubscriptionStatus: (
    id: string,
    status: SubscriptionStatus,
  ) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  updatePreferences: (updates: Partial<UserPreferences>) => Promise<void>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function readLocal<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

function toSubscription(row: Record<string, unknown>): Subscription {
  return {
    id: String(row.id),
    name: String(row.name),
    category: row.category as Subscription["category"],
    price: Number(row.price),
    currency: row.currency as Subscription["currency"],
    billingFrequency: row.billing_frequency as Subscription["billingFrequency"],
    customIntervalDays:
      row.custom_interval_days === null ? null : Number(row.custom_interval_days),
    startDate: String(row.start_date),
    renewalDate: String(row.renewal_date),
    trialEndDate: row.trial_end_date ? String(row.trial_end_date) : null,
    status: row.status as Subscription["status"],
    paymentMethod: String(row.payment_method ?? ""),
    website: String(row.website ?? ""),
    notes: String(row.notes ?? ""),
    reminderDays: Number(row.reminder_days ?? 3),
    canceledAt: row.canceled_at ? String(row.canceled_at) : null,
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

function toDatabaseInput(input: SubscriptionInput, userId: string) {
  return {
    user_id: userId,
    name: input.name,
    category: input.category,
    price: input.price,
    currency: input.currency,
    billing_frequency: input.billingFrequency,
    custom_interval_days: input.customIntervalDays,
    start_date: input.startDate,
    renewal_date: input.renewalDate,
    trial_end_date: input.trialEndDate || null,
    status: input.status,
    payment_method: input.paymentMethod,
    website: input.website,
    notes: input.notes,
    reminder_days: input.reminderDays,
  };
}

export function AppProvider({ children }: PropsWithChildren) {
  const [authMode, setAuthMode] = useState<AuthMode>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [paymentMethods, setPaymentMethods] =
    useState<PaymentMethod[]>(demoPaymentMethods);
  const [preferences, setPreferences] =
    useState<UserPreferences>(defaultPreferences);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadSupabaseData = useCallback(async (activeUser: User) => {
    const client = getSupabaseBrowserClient();
    if (!client) return;

    const [{ data: subscriptionRows, error: subscriptionError }, { data: profile }] =
      await Promise.all([
        client
          .from("subscriptions")
          .select("*")
          .order("created_at", { ascending: false }),
        client.from("profiles").select("*").eq("id", activeUser.id).maybeSingle(),
      ]);

    if (subscriptionError) {
      toast.error("Could not load subscriptions", {
        description: subscriptionError.message,
      });
    } else {
      setSubscriptions(
        (subscriptionRows ?? []).map((row: Record<string, unknown>) =>
          toSubscription(row as Record<string, unknown>),
        ),
      );
    }

    if (profile) {
      setPreferences({
        fullName: String(profile.full_name ?? activeUser.user_metadata.full_name ?? ""),
        email: activeUser.email ?? "",
        monthlyBudget: Number(profile.monthly_budget ?? 500),
        defaultCurrency: profile.default_currency as UserPreferences["defaultCurrency"],
        renewalReminders: Boolean(profile.renewal_reminders ?? true),
        trialReminders: Boolean(profile.trial_reminders ?? true),
        weeklyDigest: Boolean(profile.weekly_digest ?? false),
      });
    } else {
      setPreferences((current) => ({
        ...current,
        fullName: String(activeUser.user_metadata.full_name ?? ""),
        email: activeUser.email ?? "",
      }));
    }
  }, []);

  useEffect(() => {
    let active = true;
    const initialize = async () => {
      const demoSession = window.localStorage.getItem(STORAGE.session);
      if (demoSession === "true") {
        const storedSubscriptions = readLocal<Subscription[]>(
          STORAGE.subscriptions,
          createDemoSubscriptions(),
        );
        if (!window.localStorage.getItem(STORAGE.subscriptions)) {
          window.localStorage.setItem(
            STORAGE.subscriptions,
            JSON.stringify(storedSubscriptions),
          );
        }
        setSubscriptions(storedSubscriptions);
        setPreferences(readLocal(STORAGE.preferences, defaultPreferences));
        setPaymentMethods(readLocal(STORAGE.paymentMethods, demoPaymentMethods));
        setReadNotificationIds(readLocal(STORAGE.readNotifications, []));
        setAuthMode("demo");
        setIsLoading(false);
        return;
      }

      const client = getSupabaseBrowserClient();
      if (!client) {
        setAuthMode("anonymous");
        setIsLoading(false);
        return;
      }

      const { data } = await client.auth.getSession();
      if (!active) return;
      const activeUser = data.session?.user ?? null;
      setUser(activeUser);
      setAuthMode(activeUser ? "supabase" : "anonymous");
      if (activeUser) {
        await loadSupabaseData(activeUser);
      }
      if (active) setIsLoading(false);
    };

    void initialize();
    return () => {
      active = false;
    };
  }, [loadSupabaseData]);

  const persistDemo = useCallback(
    (
      nextSubscriptions = subscriptions,
      nextPreferences = preferences,
      nextReadIds = readNotificationIds,
    ) => {
      if (authMode !== "demo") return;
      window.localStorage.setItem(
        STORAGE.subscriptions,
        JSON.stringify(nextSubscriptions),
      );
      window.localStorage.setItem(
        STORAGE.preferences,
        JSON.stringify(nextPreferences),
      );
      window.localStorage.setItem(
        STORAGE.readNotifications,
        JSON.stringify(nextReadIds),
      );
    },
    [authMode, preferences, readNotificationIds, subscriptions],
  );

  const enterDemo = useCallback(() => {
    const demoSubscriptions = readLocal<Subscription[]>(
      STORAGE.subscriptions,
      createDemoSubscriptions(),
    );
    window.localStorage.setItem(STORAGE.session, "true");
    window.localStorage.setItem(
      STORAGE.subscriptions,
      JSON.stringify(demoSubscriptions),
    );
    document.cookie = "subtrack-demo=1; path=/; max-age=2592000; samesite=lax";
    setSubscriptions(demoSubscriptions);
    setPreferences(readLocal(STORAGE.preferences, defaultPreferences));
    setReadNotificationIds(readLocal(STORAGE.readNotifications, []));
    setAuthMode("demo");
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthResult> => {
      const client = getSupabaseBrowserClient();
      if (!client) {
        return {
          error:
            "Supabase is not configured. Use demo mode or add credentials to .env.local.",
        };
      }
      const { data, error } = await client.auth.signInWithPassword({
        email,
        password,
      });
      if (error) return { error: error.message };
      if (data.user) {
        setUser(data.user);
        setAuthMode("supabase");
        await loadSupabaseData(data.user);
      }
      return { error: null };
    },
    [loadSupabaseData],
  );

  const signup = useCallback(
    async (
      name: string,
      email: string,
      password: string,
    ): Promise<AuthResult> => {
      const client = getSupabaseBrowserClient();
      if (!client) {
        return {
          error:
            "Supabase is not configured. Use demo mode or add credentials to .env.local.",
        };
      }
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });
      if (error) return { error: error.message };
      if (data.user && data.session) {
        setUser(data.user);
        setAuthMode("supabase");
      }
      return { error: null };
    },
    [],
  );

  const resetPassword = useCallback(
    async (email: string): Promise<AuthResult> => {
      const client = getSupabaseBrowserClient();
      if (!client) {
        return {
          error:
            "Supabase is not configured. Add credentials to send password reset emails.",
        };
      }
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/settings`,
      });
      return { error: error?.message ?? null };
    },
    [],
  );

  const updatePassword = useCallback(
    async (password: string): Promise<AuthResult> => {
      const client = getSupabaseBrowserClient();
      if (!client || authMode !== "supabase") {
        return {
          error: "Password changes require a connected Supabase account.",
        };
      }
      const { error } = await client.auth.updateUser({ password });
      return { error: error?.message ?? null };
    },
    [authMode],
  );

  const logout = useCallback(async () => {
    if (authMode === "supabase") {
      await getSupabaseBrowserClient()?.auth.signOut();
    }
    window.localStorage.removeItem(STORAGE.session);
    document.cookie = "subtrack-demo=; path=/; max-age=0; samesite=lax";
    setUser(null);
    setAuthMode("anonymous");
    setSubscriptions([]);
  }, [authMode]);

  const addSubscription = useCallback(
    async (input: SubscriptionInput): Promise<Subscription> => {
      const now = new Date().toISOString();
      let created: Subscription = {
        ...input,
        id: crypto.randomUUID(),
        canceledAt: input.status === "canceled" ? now.slice(0, 10) : null,
        createdAt: now,
        updatedAt: now,
      };

      if (authMode === "supabase" && user) {
        const client = getSupabaseBrowserClient();
        const { data, error } = await client!
          .from("subscriptions")
          .insert(toDatabaseInput(input, user.id))
          .select()
          .single();
        if (error) throw new Error(error.message);
        created = toSubscription(data as Record<string, unknown>);
      }

      const next = [created, ...subscriptions];
      setSubscriptions(next);
      persistDemo(next);
      return created;
    },
    [authMode, persistDemo, subscriptions, user],
  );

  const updateSubscription = useCallback(
    async (
      id: string,
      input: SubscriptionInput,
    ): Promise<Subscription | null> => {
      const existing = subscriptions.find((item) => item.id === id);
      if (!existing) return null;

      let updated: Subscription = {
        ...existing,
        ...input,
        canceledAt:
          input.status === "canceled"
            ? existing.canceledAt ?? new Date().toISOString().slice(0, 10)
            : null,
        updatedAt: new Date().toISOString(),
      };

      if (authMode === "supabase" && user) {
        const client = getSupabaseBrowserClient();
        const { data, error } = await client!
          .from("subscriptions")
          .update(toDatabaseInput(input, user.id))
          .eq("id", id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        updated = toSubscription(data as Record<string, unknown>);
      }

      const next = subscriptions.map((item) => (item.id === id ? updated : item));
      setSubscriptions(next);
      persistDemo(next);
      return updated;
    },
    [authMode, persistDemo, subscriptions, user],
  );

  const setSubscriptionStatus = useCallback(
    async (id: string, status: SubscriptionStatus) => {
      const target = subscriptions.find((item) => item.id === id);
      if (!target) return;
      await updateSubscription(id, { ...target, status });
    },
    [subscriptions, updateSubscription],
  );

  const deleteSubscription = useCallback(
    async (id: string) => {
      if (authMode === "supabase") {
        const { error } = await getSupabaseBrowserClient()!
          .from("subscriptions")
          .delete()
          .eq("id", id);
        if (error) throw new Error(error.message);
      }
      const next = subscriptions.filter((item) => item.id !== id);
      setSubscriptions(next);
      persistDemo(next);
    },
    [authMode, persistDemo, subscriptions],
  );

  const updatePreferences = useCallback(
    async (updates: Partial<UserPreferences>) => {
      const next = { ...preferences, ...updates };
      if (authMode === "supabase" && user) {
        const client = getSupabaseBrowserClient();
        const { error } = await client!.from("profiles").upsert({
          id: user.id,
          full_name: next.fullName,
          monthly_budget: next.monthlyBudget,
          default_currency: next.defaultCurrency,
          renewal_reminders: next.renewalReminders,
          trial_reminders: next.trialReminders,
          weekly_digest: next.weeklyDigest,
        });
        if (error) throw new Error(error.message);
      }
      setPreferences(next);
      persistDemo(subscriptions, next);
    },
    [authMode, persistDemo, preferences, subscriptions, user],
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      const next = readNotificationIds.includes(id)
        ? readNotificationIds.filter((item) => item !== id)
        : [...readNotificationIds, id];
      setReadNotificationIds(next);
      persistDemo(subscriptions, preferences, next);
    },
    [persistDemo, preferences, readNotificationIds, subscriptions],
  );

  const notifications = useMemo(
    () => buildNotifications(subscriptions, readNotificationIds),
    [readNotificationIds, subscriptions],
  );

  const markAllNotificationsRead = useCallback(() => {
    const next = notifications.map((notification) => notification.id);
    setReadNotificationIds(next);
    persistDemo(subscriptions, preferences, next);
  }, [notifications, persistDemo, preferences, subscriptions]);

  const resetDemoData = useCallback(() => {
    const next = createDemoSubscriptions();
    setSubscriptions(next);
    setPreferences(defaultPreferences);
    setPaymentMethods(demoPaymentMethods);
    setReadNotificationIds([]);
    window.localStorage.setItem(STORAGE.subscriptions, JSON.stringify(next));
    window.localStorage.setItem(
      STORAGE.preferences,
      JSON.stringify(defaultPreferences),
    );
    window.localStorage.setItem(
      STORAGE.paymentMethods,
      JSON.stringify(demoPaymentMethods),
    );
    window.localStorage.setItem(STORAGE.readNotifications, "[]");
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      authMode,
      isLoading,
      user,
      subscriptions,
      paymentMethods,
      preferences,
      notifications,
      enterDemo,
      login,
      signup,
      resetPassword,
      updatePassword,
      logout,
      addSubscription,
      updateSubscription,
      setSubscriptionStatus,
      deleteSubscription,
      updatePreferences,
      markNotificationRead,
      markAllNotificationsRead,
      resetDemoData,
    }),
    [
      addSubscription,
      authMode,
      deleteSubscription,
      enterDemo,
      isLoading,
      login,
      logout,
      markAllNotificationsRead,
      markNotificationRead,
      notifications,
      paymentMethods,
      preferences,
      resetDemoData,
      resetPassword,
      updatePassword,
      setSubscriptionStatus,
      signup,
      subscriptions,
      updatePreferences,
      updateSubscription,
      user,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return context;
}

export { hasSupabaseConfig };
