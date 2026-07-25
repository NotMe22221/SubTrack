"use client";

import type { PropsWithChildren } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  CalendarDays,
  ChevronRight,
  CircleDollarSign,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Settings,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { AuthGuard } from "@/components/app/auth-guard";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useApp } from "@/components/providers/app-provider";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/savings", label: "Savings", icon: CircleDollarSign },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

const mobileItems = navItems.slice(0, 5);

function Navigation({ mobile = false }: { mobile?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className={cn("space-y-1", mobile && "mt-6")}>
      {navItems.map((item) => {
        const active =
          pathname === item.href ||
          (item.href === "/subscriptions" &&
            pathname.startsWith("/subscriptions/"));
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              active
                ? mobile
                  ? "bg-accent text-accent-foreground"
                  : "bg-sidebar-accent text-sidebar-accent-foreground"
                : mobile
                  ? "text-muted-foreground hover:bg-accent hover:text-foreground"
                  : "text-sidebar-foreground/65 hover:bg-sidebar-accent/70 hover:text-sidebar-foreground",
            )}
          >
            <item.icon className="size-4.5" strokeWidth={active ? 2.3 : 2} />
            <span>{item.label}</span>
            {active && <ChevronRight className="ms-auto size-3.5 opacity-60" />}
          </Link>
        );
      })}
    </nav>
  );
}

function UserMenu() {
  const { preferences, authMode, logout } = useApp();
  const router = useRouter();
  const initials = preferences.fullName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleLogout = async () => {
    await logout();
    toast.success("You’ve been logged out");
    router.push("/");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-10 gap-2 px-2">
            <Avatar className="size-7">
              <AvatarFallback className="bg-primary/12 text-xs font-semibold text-primary">
                {initials || "ST"}
              </AvatarFallback>
            </Avatar>
            <span className="hidden max-w-28 truncate text-sm font-medium sm:block">
              {preferences.fullName || "Account"}
            </span>
          </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <span className="block truncate">{preferences.fullName}</span>
          <span className="block truncate text-xs font-normal text-muted-foreground">
            {authMode === "demo" ? "Demo workspace" : preferences.email}
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/settings")}>
          <Settings />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={handleLogout}>
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: PropsWithChildren) {
  const { authMode, notifications } = useApp();
  const pathname = usePathname();
  const unread = notifications.filter((notification) => !notification.read).length;
  const current =
    navItems.find(
      (item) =>
        pathname === item.href ||
        (item.href === "/subscriptions" &&
          pathname.startsWith("/subscriptions")),
    )?.label ?? "SubTrack";

  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <aside className="fixed inset-y-0 start-0 z-40 hidden w-64 flex-col bg-sidebar px-4 py-5 text-sidebar-foreground lg:flex">
          <Logo href="/dashboard" inverse className="px-2" />
          <div className="mt-7">
            <Link href="/subscriptions/new">
              <Button className="w-full justify-start gap-2 shadow-sm">
                <Plus className="size-4" />
                Add subscription
              </Button>
            </Link>
          </div>
          <div className="mt-5 flex-1">
            <Navigation />
          </div>
          <div className="rounded-2xl border border-sidebar-border bg-sidebar-accent/45 p-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="size-3.5 text-sidebar-primary" />
              Smart check-in
            </div>
            <p className="mt-2 text-xs leading-relaxed text-sidebar-foreground/60">
              Review renewals weekly to catch plans you no longer use.
            </p>
          </div>
        </aside>

        <div className="lg:ps-64">
          <header className="sticky top-0 z-30 flex h-16 items-center border-b bg-background/88 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 lg:hidden">
              <Sheet>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" aria-label="Open navigation">
                      <Menu className="size-5" />
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72">
                  <SheetHeader>
                    <SheetTitle>
                      <Logo href="/dashboard" />
                    </SheetTitle>
                  </SheetHeader>
                  <div className="px-4">
                    <Navigation mobile />
                  </div>
                </SheetContent>
              </Sheet>
              <Logo href="/dashboard" compact />
            </div>
            <div className="hidden lg:block">
              <p className="text-sm font-semibold">{current}</p>
              <p className="text-xs text-muted-foreground">
                Your recurring spending, organized.
              </p>
            </div>
            <div className="ms-auto flex items-center gap-1.5">
              {authMode === "demo" && (
                <Badge variant="secondary" className="hidden sm:inline-flex">
                  Demo mode
                </Badge>
              )}
              <ThemeToggle />
              <Link href="/notifications">
                <Button variant="ghost" size="icon" className="relative" aria-label="Notifications">
                  <Bell className="size-4" />
                  {unread > 0 && (
                    <span className="absolute end-1.5 top-1.5 size-2 rounded-full bg-destructive ring-2 ring-background" />
                  )}
                </Button>
              </Link>
              <UserMenu />
            </div>
          </header>
          <main className="mx-auto max-w-[1600px] px-4 py-6 pb-24 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>

        <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-background/95 px-2 pb-[max(env(safe-area-inset-bottom),0.4rem)] pt-2 backdrop-blur-xl lg:hidden">
          <div className="grid grid-cols-5">
            {mobileItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.href === "/subscriptions" &&
                  pathname.startsWith("/subscriptions"));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-lg py-1.5 text-[10px] font-medium",
                    active ? "text-primary" : "text-muted-foreground",
                  )}
                >
                  <item.icon className="size-5" strokeWidth={active ? 2.4 : 2} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </AuthGuard>
  );
}
