import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { SectionHeading } from "./section-heading";

/** The way back from a detail to its list, named after the list ("Tutte le squadre"). */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 rounded-md px-2 text-sm font-medium text-fg-muted transition-colors duration-150 hover:text-fg"
    >
      <ArrowLeft aria-hidden="true" className="size-4" />
      {children}
    </Link>
  );
}

export interface PageHeaderProps {
  title: string;
  description?: string;
  /** A BackLink, on the pages that are inside a list. */
  back?: ReactNode;
  /** What can be done with the whole page: next to the title, under it on a phone. */
  actions?: ReactNode;
}

/** Top of a page: where one comes from, the title with one line of context, and the actions. */
export function PageHeader({ title, description, back, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-2">
      {back}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <SectionHeading as="h1" title={title} description={description} className="min-w-0" />
        {actions ? <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
