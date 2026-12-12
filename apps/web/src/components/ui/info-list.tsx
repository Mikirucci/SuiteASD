import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface InfoGroupProps {
  title: string;
  /** Short note under the group, in the small grey type of iOS footers. */
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Titled inset group (iOS Settings style): small label above, one rounded surface below holding the rows. */
export function InfoGroup({ title, footer, children, className }: InfoGroupProps) {
  return (
    <section className={cn("flex flex-col gap-2", className)}>
      <h2 className="px-4 text-xs font-medium uppercase tracking-label text-fg-muted">{title}</h2>
      <div className="overflow-hidden rounded-lg bg-surface shadow-soft">{children}</div>
      {footer ? <p className="px-4 text-xs text-fg-muted">{footer}</p> : null}
    </section>
  );
}

/** Rows of label and value inside an InfoGroup: label on the left, value on the right from `sm` up. */
export function InfoRows({ children, className }: { children: ReactNode; className?: string }) {
  return <dl className={cn("divide-y divide-line", className)}>{children}</dl>;
}

export function InfoRow({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="shrink-0 text-sm text-fg-muted">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-fg sm:text-right">{children ?? "—"}</dd>
    </div>
  );
}
