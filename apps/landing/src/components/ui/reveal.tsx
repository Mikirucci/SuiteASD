import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Fades and slides in as the block enters the screen. It is CSS only (scroll-driven animation, see globals.css):
 * no JavaScript to download or hydrate, and browsers without support simply show the block.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("reveal", className)}>{children}</div>;
}
