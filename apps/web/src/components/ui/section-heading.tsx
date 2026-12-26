import { cn } from "@/lib/cn";

export interface SectionHeadingProps {
  /** What the title is ("Squadra", "Piano"): only when the title alone, a proper name, does not say it. */
  label?: string;
  title: string;
  description?: string;
  /** Heading level: use h1 for the page title, h2 for sections. */
  as?: "h1" | "h2";
  /** id of the heading element, to label the enclosing section. */
  headingId?: string;
  className?: string;
}

/** Title of a page or of a section: the plain name of what is on the screen, the same word the menu uses. */
export function SectionHeading({ label, title, description, as: Heading = "h2", headingId, className }: SectionHeadingProps) {
  return (
    <header className={cn("flex flex-col gap-1", className)}>
      {label ? <p className="text-sm font-medium text-fg-muted">{label}</p> : null}
      <Heading id={headingId} className={cn("break-words font-semibold tracking-title text-fg", Heading === "h1" ? "text-2xl" : "text-xl")}>
        {title}
      </Heading>
      {description ? <p className="max-w-prose text-sm text-fg-muted sm:text-base">{description}</p> : null}
    </header>
  );
}
