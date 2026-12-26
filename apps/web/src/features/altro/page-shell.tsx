import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui";

export interface PageShellProps {
  title: string;
  description: string;
  /** Next to the heading: a way to the movements this section produces (see RelatedLink) or an action on the whole page. */
  actions?: ReactNode;
  children: ReactNode;
}

/** Frame of a section of the club: the title, one line on what it holds, then the content. */
export function PageShell({ title, description, actions, children }: PageShellProps) {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} description={description} actions={actions} />
      {children}
    </div>
  );
}
