import { ChevronRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** One surface, one record per line, hairlines between them: the look of every list of records. */
export function RowList({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <ul aria-label={label} className={cn("divide-y divide-line overflow-hidden rounded-lg bg-surface shadow-soft", className)}>
      {children}
    </ul>
  );
}

export interface RowLayoutProps {
  leading?: ReactNode;
  children: ReactNode;
  /** Figures and state: at the end of the line, under the text on a phone. */
  trailing?: ReactNode;
  /** Always at the far end: a menu or the arrow of a row that opens. */
  end?: ReactNode;
  className?: string;
}

/** The columns every record shares, so amounts, states and menus line up from one row to the next. */
export function RowLayout({ leading, children, trailing, end, className }: RowLayoutProps) {
  return (
    <div className={cn("relative flex min-h-16 items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5", className)}>
      {leading}
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0 sm:flex-1">{children}</div>
        {trailing ? <div className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-1">{trailing}</div> : null}
      </div>
      {end}
    </div>
  );
}

export type OpenRowProps = {
  title: string;
  /** Heading level of the title when the rows are the sections of the page. */
  as?: "h3" | "span";
  /** Lines under the title; empty ones are skipped. */
  lines?: ReadonlyArray<ReactNode>;
  /** Next to the title: a badge that is part of what the record is. */
  badge?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
} & ({ href: string; onOpen?: never } | { onOpen: () => void; href?: never });

// One real control stretched over the row: the whole line is the target and nothing is nested in it
const STRETCHED = "text-left after:absolute after:inset-0 focus-visible:outline-none";

/** A record that opens: the whole line is the link (or the button that opens its dialog). */
export function OpenRow({ title, as: Title = "span", lines = [], badge, leading, trailing, href, onOpen }: OpenRowProps) {
  return (
    <li className="group transition-colors duration-150 focus-within:ring-2 focus-within:ring-inset focus-within:ring-primary hover:bg-surface-muted">
      <RowLayout
        leading={leading}
        trailing={trailing}
        end={<ChevronRight aria-hidden="true" className="size-4 shrink-0 text-fg-subtle transition-transform duration-150 group-hover:translate-x-0.5" />}
      >
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Title className="min-w-0 break-words text-sm font-semibold text-fg">
            {href !== undefined ? (
              <Link href={href} className={STRETCHED}>
                {title}
              </Link>
            ) : (
              <button type="button" aria-haspopup="dialog" onClick={onOpen} className={STRETCHED}>
                {title}
              </button>
            )}
          </Title>
          {badge}
        </div>
        {lines.map((line, index) => (line ? <p key={index} className="break-words text-sm text-fg-muted">{line}</p> : null))}
      </RowLayout>
    </li>
  );
}
