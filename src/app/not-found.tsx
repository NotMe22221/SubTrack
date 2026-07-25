import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex h-20 items-center px-5 sm:px-8">
        <Logo />
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-20 text-center">
        <div>
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <SearchX className="size-5" />
          </span>
          <p className="metric-number mt-5 text-sm text-primary">404</p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight">Page not found</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            The page you’re looking for doesn’t exist or has moved.
          </p>
          <Link href="/" className="mt-6 inline-block">
            <Button variant="outline">
              <ArrowLeft />
              Back to SubTrack
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
