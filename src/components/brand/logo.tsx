import Link from "next/link";
import { Layers3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  href?: string;
  compact?: boolean;
  inverse?: boolean;
  className?: string;
}

export function Logo({
  href = "/",
  compact = false,
  inverse = false,
  className,
}: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 font-semibold tracking-tight",
        inverse ? "text-sidebar-foreground" : "text-foreground",
        className,
      )}
      aria-label="SubTrack home"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm shadow-primary/25">
        <Layers3 className="size-4.5" strokeWidth={2.4} />
      </span>
      {!compact && <span className="text-lg">SubTrack</span>}
    </Link>
  );
}
