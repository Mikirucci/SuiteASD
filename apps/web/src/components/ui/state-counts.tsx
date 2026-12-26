import { cn } from "@/lib/cn";

const TONE_CLASSES = {
  quiet: "text-fg-muted",
  warning: "font-medium text-warning",
  danger: "font-medium text-danger",
} as const;

export interface StateCount {
  count: number;
  /** What the number counts, in its own form for one or many ("scaduto", "scaduti"). */
  label: string;
  tone?: keyof typeof TONE_CLASSES;
}

export interface StateCountsProps {
  counts: readonly StateCount[];
  /** Said when every count is zero. */
  empty: string;
  className?: string;
}

/** How a group is doing, in words: "12 in regola, 2 scaduti". States that count nobody are left out. */
export function StateCounts({ counts, empty, className }: StateCountsProps) {
  const present = counts.filter(({ count }) => count > 0);
  return (
    <p className={cn("flex flex-wrap gap-x-4 gap-y-1 text-sm tabular-nums", className)}>
      {present.length === 0 ? <span className="text-fg-muted">{empty}</span> : null}
      {present.map(({ count, label, tone = "quiet" }) => (
        <span key={label} className={TONE_CLASSES[tone]}>
          {count} {label}
        </span>
      ))}
    </p>
  );
}
