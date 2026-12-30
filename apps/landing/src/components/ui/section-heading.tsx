import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Highlighted } from "./highlight";

export interface SectionHeadingProps {
  title: string;
  /** Substring of `title` shown in the accent colour. */
  highlight?: string;
  description?: ReactNode;
  as?: "h1" | "h2";
  id?: string;
  align?: "start" | "center";
  className?: string;
}

/** Headline on top, one short paragraph below: nothing floats next to it. */
export function SectionHeading({ title, highlight, description, as: Heading = "h2", id, align = "start", className }: SectionHeadingProps) {
  return (
    <header className={cn("flex flex-col gap-4", align === "center" && "items-center text-center", className)}>
      <Heading
        id={id}
        className={cn(
          "text-balance font-extrabold tracking-title text-fg",
          Heading === "h1" ? "text-3xl" : "text-2xl sm:text-3xl",
        )}
      >
        {highlight ? <Highlighted text={title} highlight={highlight} /> : title}
      </Heading>
      {description ? <div className="max-w-prose text-pretty text-lg text-fg-muted">{description}</div> : null}
    </header>
  );
}
