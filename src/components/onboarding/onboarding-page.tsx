"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, WalletCards } from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/app/auth-guard";
import { Logo } from "@/components/brand/logo";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

export function OnboardingPage() {
  const { preferences, updatePreferences } = useApp();
  const router = useRouter();
  const [budget, setBudget] = useState(preferences.monthlyBudget);
  const [step, setStep] = useState(1);

  const finish = async () => {
    await updatePreferences({ monthlyBudget: budget });
    toast.success("Your workspace is ready");
    router.push("/dashboard");
  };

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <header className="mx-auto flex h-20 max-w-5xl items-center px-5 sm:px-8">
          <Logo href="/dashboard" />
          <span className="ms-auto text-xs text-muted-foreground">Step {step} of 3</span>
        </header>
        <main className="mx-auto max-w-xl px-5 pb-20 pt-10 sm:px-8">
          <Progress value={(step / 3) * 100} className="mb-8" />
          <Card>
            <CardContent className="p-7 sm:p-9">
              {step === 1 && (
                <div>
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <WalletCards className="size-5" />
                  </span>
                  <h1 className="mt-5 text-2xl font-semibold tracking-tight">
                    Set a monthly subscription budget
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    This becomes your dashboard target. You can change it any time.
                  </p>
                  <div className="mt-6 space-y-2">
                    <Label htmlFor="budget">Monthly budget</Label>
                    <div className="relative">
                      <span className="absolute start-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">$</span>
                      <Input
                        id="budget"
                        type="number"
                        min="0"
                        value={budget}
                        onChange={(event) => setBudget(Number(event.target.value))}
                        className="h-11 ps-7"
                      />
                    </div>
                  </div>
                </div>
              )}
              {step === 2 && (
                <div>
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                    <Check className="size-5" />
                  </span>
                  <h1 className="mt-5 text-2xl font-semibold tracking-tight">
                    Add your subscriptions
                  </h1>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Start with the services you use most. You’ll enter price, billing
                    schedule, renewal date, and reminder timing on one simple form.
                  </p>
                  <ul className="mt-6 space-y-3 text-sm">
                    {[
                      "Monthly and yearly costs calculate automatically",
                      "Free-trial dates create dedicated reminders",
                      "Card details are never required",
                    ].map((item) => (
                      <li key={item} className="flex items-center gap-2">
                        <Check className="size-4 text-emerald-500" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {step === 3 && (
                <div className="text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                    <Check className="size-5" />
                  </span>
                  <h1 className="mt-5 text-2xl font-semibold tracking-tight">
                    You’re ready to take control
                  </h1>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    Your dashboard will turn every subscription into clear totals,
                    upcoming dates, and useful decisions.
                  </p>
                </div>
              )}

              <div className="mt-8 flex justify-between gap-3">
                {step > 1 ? (
                  <Button variant="ghost" onClick={() => setStep((current) => current - 1)}>
                    Back
                  </Button>
                ) : (
                  <span />
                )}
                {step < 3 ? (
                  <Button onClick={() => setStep((current) => current + 1)}>
                    Continue
                    <ArrowRight />
                  </Button>
                ) : (
                  <Button onClick={() => void finish()}>
                    Open dashboard
                    <ArrowRight />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </AuthGuard>
  );
}
