import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "inverse";
export type ButtonSize = "md" | "lg";

// Every button is a pill. `inverse` is the one for the blue closing block.
const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-primary text-white shadow-brand hover:bg-primary-hover active:bg-primary-active",
  secondary: "border border-line-strong bg-surface text-fg hover:bg-ink-100 active:bg-ink-200",
  inverse: "bg-surface text-brand-700 hover:bg-brand-50 active:bg-brand-100",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "h-11 gap-2 px-5 text-sm",
  lg: "h-14 gap-2 px-8 text-base",
};

const baseClasses =
  "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-full font-bold " +
  "transition-[background-color,color,transform,box-shadow] duration-200 ease-soft " +
  "active:scale-[0.98] [&_svg]:size-4 [&_svg]:shrink-0";

export function buttonClasses({
  variant = "primary",
  size = "md",
}: { variant?: ButtonVariant; size?: ButtonSize } = {}): string {
  return cn(baseClasses, variantClasses[variant], sizeClasses[size]);
}
