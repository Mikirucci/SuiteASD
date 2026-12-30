import { Zap } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type ChipTone = "success" | "warning" | "danger" | "brand" | "neutral";

const toneClasses: Record<ChipTone, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  brand: "bg-primary-soft text-brand-700",
  neutral: "bg-ink-100 text-ink-700",
};

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: ChipTone;
  icon?: ReactNode;
  uppercase?: boolean;
}

export function Chip({ tone = "neutral", icon, uppercase, className, children, ...props }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold [&_svg]:size-3.5 [&_svg]:shrink-0",
        uppercase && "uppercase tracking-label",
        toneClasses[tone],
        className,
      )}
      {...props}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
      ) : null}
      {children}
    </span>
  );
}

/** The recurring "automatic" tag of the platform. */
export function AutoChip({ children = "Automatico", className }: { children?: ReactNode; className?: string }) {
  return (
    <Chip tone="success" uppercase icon={<Zap fill="currentColor" />} className={className}>
      {children}
    </Chip>
  );
}

/** The bolt that marks what the app does by itself, small enough to sit at the end of a title. */
export function AutoMark({ className }: { className?: string }) {
  return (
    <span title="Automatico" className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success", className)}>
      <Zap aria-hidden="true" className="size-3.5" fill="currentColor" />
      <span className="sr-only">Automatico</span>
    </span>
  );
}
