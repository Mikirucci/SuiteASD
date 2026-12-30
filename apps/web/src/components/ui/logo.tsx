import { cn } from "@/lib/cn";

export interface AppIconProps {
  /** Pixel size (the icon is square). */
  size?: number;
  className?: string;
  /** Hide from assistive tech when the wordmark is next to it. */
  decorative?: boolean;
  /** Inverted colours, for the solid blue panels. */
  onColor?: boolean;
}

/** Volleyball in white on a rounded blue square: the SuiteASD app icon. */
export function AppIcon({ size = 40, className, decorative, onColor = false }: AppIconProps) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "SuiteASD"}
      aria-hidden={decorative || undefined}
      className={cn("shrink-0", className)}
    >
      <rect width="64" height="64" rx="16" className={onColor ? "fill-white" : "fill-brand-500"} />
      {/* Ball geometry derived from the Lucide "volleyball" glyph (ISC), the same one used in the promo video */}
      <g transform="translate(12.8 12.8) scale(1.6)" fill="none" className={onColor ? "stroke-court" : "stroke-white"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M11 7a16 16 20 0 1 10.98 4.362" />
        <path d="M12 12a13 13 0 0 1-8.66 5" />
        <path d="M16.83 13.634a16 16 0 0 1-9.267 7.328" />
        <path d="M20.66 17A13 13 0 0 0 12 12a13 13 0 0 1 0-10" />
        <path d="M8.17 15.366a16 16 0 0 1-1.713-11.69" />
      </g>
    </svg>
  );
}

export interface LogoProps {
  /** `mark` shows only the icon. */
  variant?: "full" | "mark";
  size?: number;
  /** White wordmark and white icon tile, for the solid blue panels. */
  onColor?: boolean;
  className?: string;
}

export function Logo({ variant = "full", size = 36, onColor = false, className }: LogoProps) {
  if (variant === "mark") return <AppIcon size={size} className={className} />;
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <AppIcon size={size} decorative onColor={onColor} />
      <span className={cn("text-lg font-semibold tracking-title", onColor ? "text-white" : "text-fg")}>SuiteASD</span>
    </span>
  );
}
