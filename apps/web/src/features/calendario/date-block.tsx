import { cn } from "@/lib/cn";

const dayFormat = new Intl.DateTimeFormat("it-IT", { day: "numeric" });
const monthFormat = new Intl.DateTimeFormat("it-IT", { month: "short" });

/** Day over month, like a page of a wall calendar: the anchor the eye follows down a list of appointments. */
export function DateBlock({ iso, className }: { iso: string; className?: string }) {
  const date = new Date(iso);
  return (
    <time
      dateTime={iso}
      className={cn("flex size-12 shrink-0 flex-col items-center justify-center rounded-md bg-surface-muted text-fg", className)}
    >
      <span className="text-lg font-semibold leading-5 tabular-nums">{dayFormat.format(date)}</span>{" "}
      <span className="text-xs leading-4 text-fg-muted">{monthFormat.format(date)}</span>
    </time>
  );
}
