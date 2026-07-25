"use client";

import { useState } from "react";
import {
  Bell,
  Database,
  Download,
  KeyRound,
  RotateCcw,
  Save,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { PageHeader } from "@/components/page-header";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { UserPreferences } from "@/lib/types";

function downloadFile(contents: string, filename: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function escapeCsv(value: string | number | null): string {
  const text = value === null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

export function SettingsPage() {
  const {
    authMode,
    subscriptions,
    paymentMethods,
    preferences,
    updatePreferences,
    updatePassword,
    resetDemoData,
  } = useApp();
  const [draft, setDraft] = useState<UserPreferences>(preferences);
  const [password, setPassword] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    setIsSaving(true);
    try {
      await updatePreferences(draft);
      toast.success("Settings saved");
    } catch (error) {
      toast.error("Could not save settings", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const changePassword = async () => {
    if (password.length < 8) {
      toast.error("Use at least 8 characters");
      return;
    }
    const result = await updatePassword(password);
    if (result.error) {
      toast.error("Could not change password", { description: result.error });
      return;
    }
    setPassword("");
    toast.success("Password updated");
  };

  const exportJson = () => {
    downloadFile(
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          profile: preferences,
          subscriptions,
          paymentMethods,
        },
        null,
        2,
      ),
      `subtrack-export-${new Date().toISOString().slice(0, 10)}.json`,
      "application/json",
    );
    toast.success("JSON export downloaded");
  };

  const exportCsv = () => {
    const fields = [
      "name",
      "category",
      "price",
      "currency",
      "billingFrequency",
      "startDate",
      "renewalDate",
      "trialEndDate",
      "status",
      "paymentMethod",
      "website",
      "notes",
    ] as const;
    const lines = [
      fields.join(","),
      ...subscriptions.map((subscription) =>
        fields.map((field) => escapeCsv(subscription[field])).join(","),
      ),
    ];
    downloadFile(
      lines.join("\n"),
      `subtrack-export-${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8",
    );
    toast.success("CSV export downloaded");
  };

  const updateDraft = <Key extends keyof UserPreferences>(
    key: Key,
    value: UserPreferences[Key],
  ) => setDraft((current) => ({ ...current, [key]: value }));

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        eyebrow="Your workspace"
        title="Settings"
        description="Manage your profile, budget, reminders, security, and portable data."
      />

      <Tabs defaultValue="general">
        <TabsList className="mb-5 w-full justify-start overflow-x-auto sm:w-auto">
          <TabsTrigger value="general">General</TabsTrigger>
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="payments">Payment methods</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="data">Data & export</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Profile & budget</CardTitle>
              <CardDescription>Used for your dashboard greeting and spending target.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  value={draft.fullName}
                  onChange={(event) => updateDraft("fullName", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" value={draft.email} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="monthlyBudget">Monthly budget</Label>
                <Input
                  id="monthlyBudget"
                  type="number"
                  min="0"
                  step="10"
                  value={draft.monthlyBudget}
                  onChange={(event) =>
                    updateDraft("monthlyBudget", Number(event.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="currency">Default currency</Label>
                <Input id="currency" value={draft.defaultCurrency} disabled />
              </div>
              <div className="sm:col-span-2">
                <Button onClick={() => void save()} disabled={isSaving}>
                  <Save />
                  Save changes
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Reminder preferences</CardTitle>
              <CardDescription>Choose which in-app signals matter to you.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-1">
              {[
                {
                  key: "renewalReminders",
                  title: "Renewal reminders",
                  copy: "Notify me before scheduled subscription payments.",
                },
                {
                  key: "trialReminders",
                  title: "Trial ending reminders",
                  copy: "Warn me before a free trial becomes paid.",
                },
                {
                  key: "weeklyDigest",
                  title: "Weekly digest",
                  copy: "Summarize renewals and spending once a week.",
                },
              ].map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 rounded-xl px-2 py-4"
                >
                  <div className="flex gap-3">
                    <Bell className="mt-0.5 size-4 text-primary" />
                    <div>
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{item.copy}</p>
                    </div>
                  </div>
                  <Switch
                    checked={draft[item.key as keyof UserPreferences] as boolean}
                    onCheckedChange={(checked) =>
                      updateDraft(
                        item.key as "renewalReminders" | "trialReminders" | "weeklyDigest",
                        checked,
                      )
                    }
                  />
                </div>
              ))}
              <Button className="mt-4" onClick={() => void save()} disabled={isSaving}>
                <Save />
                Save preferences
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Payment references</CardTitle>
              <CardDescription>
                Safe labels only. SubTrack never stores full card or banking details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {paymentMethods.map((method) => (
                <div
                  key={method.id}
                  className="flex items-center gap-3 rounded-xl border p-4"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                    <WalletCards className="size-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">{method.displayName}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {method.type.replace("_", " ")}
                      {method.lastFour ? ` · •••• ${method.lastFour}` : ""}
                    </p>
                  </div>
                  {method.isDefault && <Badge variant="secondary">Default</Badge>}
                </div>
              ))}
              <Alert>
                <ShieldCheck />
                <AlertDescription>
                  For safety, only payment type, display name, and optional last four
                  digits are stored.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle>Account security</CardTitle>
              <CardDescription>Update your password for the connected account.</CardDescription>
            </CardHeader>
            <CardContent className="max-w-md space-y-4">
              {authMode === "demo" && (
                <Alert>
                  <KeyRound />
                  <AlertDescription>
                    Demo mode has no password. Connect Supabase and create an account to
                    use this control.
                  </AlertDescription>
                </Alert>
              )}
              <div className="space-y-2">
                <Label htmlFor="newPassword">New password</Label>
                <Input
                  id="newPassword"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  disabled={authMode === "demo"}
                />
              </div>
              <Button
                onClick={() => void changePassword()}
                disabled={authMode === "demo" || !password}
              >
                <KeyRound />
                Update password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Export your data</CardTitle>
                <CardDescription>Download a portable copy whenever you need it.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" onClick={exportCsv}>
                  <Download />
                  Export subscriptions as CSV
                </Button>
                <Button variant="outline" className="w-full justify-start" onClick={exportJson}>
                  <Database />
                  Export full workspace as JSON
                </Button>
              </CardContent>
            </Card>
            {authMode === "demo" && (
              <Card>
                <CardHeader>
                  <CardTitle>Reset demo workspace</CardTitle>
                  <CardDescription>Restore the original realistic sample data.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    variant="outline"
                    onClick={() => {
                      resetDemoData();
                      toast.success("Demo data restored");
                    }}
                  >
                    <RotateCcw />
                    Restore demo data
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
