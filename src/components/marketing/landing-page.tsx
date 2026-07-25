"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BellRing,
  CalendarCheck2,
  Check,
  CircleDollarSign,
  LockKeyhole,
  PieChart,
  Sparkles,
  TrendingDown,
  WalletCards,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useApp } from "@/components/providers/app-provider";
import { SubscriptionMark } from "@/components/subscription-mark";

const features = [
  {
    icon: CalendarCheck2,
    title: "Never miss a renewal",
    description:
      "See every payment and free-trial ending date before it reaches your account.",
  },
  {
    icon: PieChart,
    title: "Know where it goes",
    description:
      "Clear category breakdowns and real cost equivalents make spending easy to understand.",
  },
  {
    icon: TrendingDown,
    title: "Turn cancellations into wins",
    description:
      "Track the money you keep after canceling plans that no longer earn their place.",
  },
];

export function LandingPage() {
  const { enterDemo } = useApp();
  const router = useRouter();

  const openDemo = () => {
    enterDemo();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <header className="relative z-20 mx-auto flex h-20 max-w-7xl items-center px-5 sm:px-8">
        <Logo />
        <nav className="ms-auto hidden items-center gap-7 text-sm text-muted-foreground md:flex">
          <a href="#features" className="transition-colors hover:text-foreground">
            Features
          </a>
          <a href="#security" className="transition-colors hover:text-foreground">
            Security
          </a>
        </nav>
        <div className="ms-auto flex items-center gap-2 md:ms-8">
          <ThemeToggle />
          <Link href="/login">
            <Button variant="ghost" className="hidden sm:inline-flex">
              Log in
            </Button>
          </Link>
          <Link href="/signup">
            <Button>
              Get started
              <ArrowRight />
            </Button>
          </Link>
        </div>
      </header>

      <main>
        <section className="relative border-b">
          <div className="pointer-events-none absolute inset-0 subtle-grid [mask-image:linear-gradient(to_bottom,black,transparent_82%)] opacity-55" />
          <div className="pointer-events-none absolute start-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary/12 blur-[110px]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 lg:grid-cols-[1fr_0.92fr] lg:pb-28 lg:pt-24">
            <div className="max-w-2xl">
              <Badge variant="secondary" className="mb-5 gap-1.5 rounded-full px-3 py-1">
                <Sparkles className="size-3.5 text-primary" />
                A calmer way to manage recurring spend
              </Badge>
              <h1 className="text-balance text-4xl font-semibold tracking-[-0.04em] sm:text-6xl lg:text-[4.25rem] lg:leading-[1.02]">
                See what renews.
                <span className="block text-primary">Keep what matters.</span>
              </h1>
              <p className="mt-6 max-w-xl text-pretty text-lg leading-8 text-muted-foreground">
                SubTrack brings every subscription, renewal, budget, and cancellation
                into one clear view—so recurring costs never catch you off guard.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button size="lg" onClick={openDemo} className="h-12 px-6">
                  Explore the live demo
                  <ArrowRight />
                </Button>
                <Link href="/signup">
                  <Button size="lg" variant="outline" className="h-12 w-full px-6">
                    Create free account
                  </Button>
                </Link>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                {["No card required", "Demo works offline", "Export anytime"].map(
                  (item) => (
                    <span key={item} className="inline-flex items-center gap-1.5">
                      <Check className="size-3.5 text-emerald-500" />
                      {item}
                    </span>
                  ),
                )}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:mx-0">
              <div className="absolute -inset-7 rounded-[2rem] bg-primary/7 blur-2xl" />
              <Card className="relative overflow-hidden border-border/80 bg-card/92 shadow-2xl shadow-slate-950/10 backdrop-blur">
                <CardContent className="p-0">
                  <div className="flex items-center justify-between border-b px-5 py-4">
                    <div>
                      <p className="text-sm font-semibold">Monthly overview</p>
                      <p className="text-xs text-muted-foreground">July 2026</p>
                    </div>
                    <Badge variant="secondary">On track</Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-px bg-border sm:grid-cols-3">
                    {[
                      ["Monthly cost", "$384.89"],
                      ["Yearly estimate", "$4,619"],
                      ["Active plans", "10"],
                    ].map(([label, value]) => (
                      <div key={label} className="bg-card p-4 sm:p-5">
                        <p className="text-xs text-muted-foreground">{label}</p>
                        <p className="metric-number mt-2 text-xl font-semibold">{value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="grid gap-5 p-5 sm:grid-cols-[1fr_0.9fr]">
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground">Budget usage</p>
                          <p className="metric-number mt-1 text-sm font-semibold">$384 of $500</p>
                        </div>
                        <span className="text-xs font-semibold text-emerald-600">23% left</span>
                      </div>
                      <Progress value={77} />
                      <div className="mt-7 flex h-24 items-end gap-2">
                        {[48, 56, 51, 68, 61, 77].map((height, index) => (
                          <div
                            key={height}
                            className="flex-1 rounded-t-md bg-primary/20 last:bg-primary"
                            style={{ height: `${height}%` }}
                            aria-label={`Month ${index + 1}: ${height}% budget used`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3">
                      <p className="text-xs font-medium text-muted-foreground">
                        Coming up
                      </p>
                      {[
                        ["Canva Pro", "Jul 30", "$14.99"],
                        ["Spotify", "Aug 1", "$11.99"],
                        ["Xbox", "Aug 4", "$19.99"],
                      ].map(([name, date, price]) => (
                        <div key={name} className="flex items-center gap-3">
                          <SubscriptionMark name={name} className="size-8 rounded-lg text-[10px]" />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium">{name}</p>
                            <p className="text-[11px] text-muted-foreground">{date}</p>
                          </div>
                          <span className="metric-number text-xs font-medium">{price}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="absolute -bottom-6 -start-5 hidden items-center gap-3 rounded-2xl border bg-card px-4 py-3 shadow-xl sm:flex">
                <span className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600">
                  <CircleDollarSign className="size-4.5" />
                </span>
                <div>
                  <p className="text-xs text-muted-foreground">Saved this year</p>
                  <p className="metric-number text-sm font-semibold">$239.88</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Built for clarity
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
              Every recurring dollar has a place.
            </h2>
            <p className="mt-4 text-muted-foreground">
              From your first free trial to your next annual renewal, SubTrack
              keeps the details useful and the decisions yours.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border/70">
                <CardContent className="p-6">
                  <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <feature.icon className="size-5" />
                  </span>
                  <h3 className="mt-5 font-semibold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section id="security" className="border-y bg-card">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center">
            <div>
              <Badge variant="outline" className="mb-4 gap-1.5">
                <LockKeyhole className="size-3.5" />
                Privacy by design
              </Badge>
              <h2 className="text-3xl font-semibold tracking-tight">
                Your cards stay in your wallet.
              </h2>
              <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
                SubTrack stores only a payment label, type, and optional last four
                digits. No full card numbers, CVVs, or banking credentials—ever.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [WalletCards, "Safe payment labels", "Know what account pays without storing sensitive details."],
                [BellRing, "Private reminders", "In-app alerts stay tied to your own account and records."],
              ].map(([Icon, title, copy]) => {
                const FeatureIcon = Icon as typeof WalletCards;
                return (
                  <div key={String(title)} className="rounded-2xl border bg-background p-5">
                    <FeatureIcon className="size-5 text-primary" />
                    <p className="mt-4 text-sm font-semibold">{String(title)}</p>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {String(copy)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-5 py-20 text-center sm:px-8 lg:py-28">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Recurring costs, finally under control.
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground">
            Start with realistic demo data, make changes, and see every chart and
            total update instantly.
          </p>
          <Button size="lg" className="mt-8 h-12 px-7" onClick={openDemo}>
            Open SubTrack demo
            <ArrowRight />
          </Button>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:px-8">
          <Logo compact />
          <p>© 2026 SubTrack. Spend with intention.</p>
          <p className="sm:ms-auto">Built for recurring clarity.</p>
        </div>
      </footer>
    </div>
  );
}
