"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { ArrowRight, Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  hasSupabaseConfig,
  useApp,
} from "@/components/providers/app-provider";

type AuthFormMode = "login" | "signup" | "reset";

const authSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").optional(),
  email: z.email("Enter a valid email address"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .optional(),
});

type AuthValues = z.infer<typeof authSchema>;

interface AuthFormProps {
  mode: AuthFormMode;
}

const content = {
  login: {
    title: "Welcome back",
    description: "Log in to see what’s renewing next.",
    submit: "Log in",
  },
  signup: {
    title: "Create your account",
    description: "Build a clear view of every recurring cost.",
    submit: "Create account",
  },
  reset: {
    title: "Reset your password",
    description: "We’ll send a secure reset link to your email.",
    submit: "Send reset link",
  },
} satisfies Record<
  AuthFormMode,
  { title: string; description: string; submit: string }
>;

export function AuthForm({ mode }: AuthFormProps) {
  const { enterDemo, login, signup, resetPassword } = useApp();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<AuthValues>({
    resolver: zodResolver(authSchema),
    defaultValues: {
      email: "",
      ...(mode === "signup" ? { name: "" } : {}),
      ...(mode !== "reset" ? { password: "" } : {}),
    },
  });

  const onSubmit = async (values: AuthValues) => {
    setServerError(null);
    setIsSubmitting(true);
    try {
      if (mode === "login") {
        const result = await login(values.email, values.password ?? "");
        if (result.error) {
          setServerError(result.error);
          return;
        }
        toast.success("Welcome back");
        router.push(searchParams.get("next") ?? "/dashboard");
      } else if (mode === "signup") {
        if (!values.name) {
          setServerError("Enter your full name.");
          return;
        }
        const result = await signup(
          values.name,
          values.email,
          values.password ?? "",
        );
        if (result.error) {
          setServerError(result.error);
          return;
        }
        toast.success("Account created", {
          description: "Check your email if confirmation is enabled.",
        });
        router.push("/onboarding");
      } else {
        const result = await resetPassword(values.email);
        if (result.error) {
          setServerError(result.error);
          return;
        }
        toast.success("Reset email sent", {
          description: "Check your inbox for the secure link.",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDemo = () => {
    enterDemo();
    toast.success("Demo workspace ready");
    router.push("/dashboard");
  };

  const copy = content[mode];

  return (
    <div className="relative flex min-h-screen flex-col bg-background">
      <div className="pointer-events-none absolute inset-0 subtle-grid [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] opacity-35" />
      <header className="relative z-10 flex h-20 items-center px-5 sm:px-8">
        <Logo />
        <div className="ms-auto">
          <ThemeToggle />
        </div>
      </header>
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 pb-20 pt-6">
        <div className="w-full max-w-md">
          <div className="mb-6 text-center">
            <span className="mx-auto mb-4 flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles className="size-5" />
            </span>
            <h1 className="text-2xl font-semibold tracking-tight">{copy.title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{copy.description}</p>
          </div>
          <Card className="shadow-xl shadow-slate-950/5">
            <CardHeader className="sr-only">
              <CardTitle>{copy.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
                {mode === "signup" && (
                  <div className="space-y-2">
                    <Label htmlFor="name">Full name</Label>
                    <Input
                      id="name"
                      autoComplete="name"
                      placeholder="Alex Morgan"
                      {...register("name")}
                    />
                    {errors.name && (
                      <p className="text-xs text-destructive">{errors.name.message}</p>
                    )}
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email address</Label>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-destructive">{errors.email.message}</p>
                  )}
                </div>
                {mode !== "reset" && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="password">Password</Label>
                      {mode === "login" && (
                        <Link
                          href="/reset-password"
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          Forgot password?
                        </Link>
                      )}
                    </div>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete={mode === "login" ? "current-password" : "new-password"}
                        className="pe-10"
                        {...register("password")}
                      />
                      <button
                        type="button"
                        className="absolute inset-y-0 end-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
                        onClick={() => setShowPassword((current) => !current)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-xs text-destructive">
                        {errors.password.message}
                      </p>
                    )}
                  </div>
                )}

                {serverError && (
                  <Alert variant="destructive">
                    <AlertDescription>{serverError}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="animate-spin" /> : null}
                  {copy.submit}
                  {!isSubmitting && <ArrowRight />}
                </Button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">or</span>
                <Separator className="flex-1" />
              </div>

              <Button variant="outline" className="w-full" onClick={openDemo}>
                Explore with demo data
              </Button>
              {!hasSupabaseConfig() && (
                <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
                  Supabase credentials aren’t configured, so demo mode is available
                  immediately.
                </p>
              )}
            </CardContent>
          </Card>
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {mode === "login" ? (
              <>
                New to SubTrack?{" "}
                <Link href="/signup" className="font-medium text-primary hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                {mode === "reset" ? "Remembered it?" : "Already have an account?"}{" "}
                <Link href="/login" className="font-medium text-primary hover:underline">
                  Log in
                </Link>
              </>
            )}
          </p>
        </div>
      </main>
    </div>
  );
}
