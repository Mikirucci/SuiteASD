import type { ReactNode } from "react";
import { SectionHeading } from "@/components/ui";

export interface ShowcaseSectionProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** A block of the /design page. */
export function ShowcaseSection({ id, title, description, children }: ShowcaseSectionProps) {
  return (
    <section aria-labelledby={`${id}-title`} id={id} className="scroll-mt-8">
      <SectionHeading headingId={`${id}-title`} title={title} description={description} />
      <div className="mt-8 flex flex-col gap-10">{children}</div>
    </section>
  );
}

/** Caption + live example: every state is shown, never implied. */
export function Specimen({ caption, children, className }: { caption: string; children: ReactNode; className?: string }) {
  return (
    <figure className="flex flex-col gap-3">
      <figcaption className="text-xs font-semibold text-fg-muted">{caption}</figcaption>
      <div className={className}>{children}</div>
    </figure>
  );
}
