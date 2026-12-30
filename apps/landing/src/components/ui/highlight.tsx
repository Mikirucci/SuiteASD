import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The keyword of a headline: the one place of the sentence that carries the accent colour. */
export function Highlight({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("text-primary-fg", className)}>{children}</span>;
}

/** Renders `text` with the first occurrence of `highlight` in the accent colour. */
export function Highlighted({ text, highlight }: { text: string; highlight: string }) {
  const at = text.indexOf(highlight);
  if (at === -1) return text;
  return (
    <>
      {text.slice(0, at)}
      <Highlight>{highlight}</Highlight>
      {text.slice(at + highlight.length)}
    </>
  );
}
