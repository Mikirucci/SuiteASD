import { Children, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Skeleton } from "./skeleton";

/** Columns of the strip for each number of figures: always whole rows, so no empty cell shows. */
const COLUMNS: Readonly<Record<number, string>> = {
  2: "grid-cols-2",
  3: "sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
  5: "grid-cols-2 lg:grid-cols-5 max-lg:[&>:last-child]:col-span-2",
};

// gap-px over the line colour draws the dividers, whatever the number of columns
const GROUP_CLASSES = "grid gap-px overflow-hidden rounded-lg bg-line shadow-soft";

export interface StatGroupProps {
  /** Accessible name of the figures. */
  label: string;
  /** From two to five StatTile. */
  children: ReactNode;
}

/** The figures to read first on a page: one surface split by hairlines, not a row of cards. */
export function StatGroup({ label, children }: StatGroupProps) {
  return (
    <section aria-label={label} className={cn(GROUP_CLASSES, COLUMNS[Children.toArray(children).length])}>
      {children}
    </section>
  );
}

/** Same surface as StatGroup while the figures load. */
export function StatGroupSkeleton({ label, count = 4 }: { label: string; count?: number }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={cn(GROUP_CLASSES, COLUMNS[count])}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="flex flex-col gap-2 bg-surface p-4 sm:p-5">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-7 w-24 max-w-full" />
          <Skeleton className="h-4 w-28 max-w-full" />
        </div>
      ))}
    </div>
  );
}

const VALUE_CLASSES = {
  default: "text-fg",
  warning: "text-warning",
  danger: "text-danger",
} as const;

export interface StatTileProps {
  label: string;
  value: ReactNode;
  /** What the number counts ("documenti"), written small next to it. */
  unit?: string;
  note?: ReactNode;
  /** Colour only for a figure that asks for something: a number that is fine stays neutral. */
  tone?: keyof typeof VALUE_CLASSES;
}

/** One figure of a StatGroup: label, big value, an optional note. */
export function StatTile({ label, value, unit, note, tone = "default" }: StatTileProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1 bg-surface p-4 sm:p-5">
      <p className="text-sm font-medium text-fg-muted">{label}</p>
      <p className={cn("flex flex-wrap items-baseline gap-x-2 text-2xl font-semibold tracking-title tabular-nums", VALUE_CLASSES[tone])}>
        {value}
        {unit ? (
          <>
            {" "}
            <span className="text-sm font-normal tracking-normal text-fg-muted">{unit}</span>
          </>
        ) : null}
      </p>
      {note ? <div className="break-words text-sm text-fg-muted">{note}</div> : null}
    </div>
  );
}
