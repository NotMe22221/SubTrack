import { cn } from "@/lib/utils";

const palette = [
  "bg-blue-500/12 text-blue-600 dark:text-blue-400",
  "bg-violet-500/12 text-violet-600 dark:text-violet-400",
  "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
  "bg-amber-500/12 text-amber-700 dark:text-amber-400",
  "bg-rose-500/12 text-rose-600 dark:text-rose-400",
];

interface SubscriptionMarkProps {
  name: string;
  className?: string;
}

export function SubscriptionMark({ name, className }: SubscriptionMarkProps) {
  const index =
    Array.from(name).reduce((sum, character) => sum + character.charCodeAt(0), 0) %
    palette.length;

  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold",
        palette[index],
        className,
      )}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
