"use client";

import { useEffect, type PropsWithChildren } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Layers3 } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

export function AuthGuard({ children }: PropsWithChildren) {
  const { authMode, isLoading } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && authMode === "anonymous") {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [authMode, isLoading, pathname, router]);

  if (isLoading || authMode === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <span className="flex size-11 animate-pulse items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Layers3 className="size-5" />
          </span>
          <p className="text-sm">Loading your subscriptions…</p>
        </div>
      </div>
    );
  }

  if (authMode === "anonymous") {
    return null;
  }

  return children;
}
