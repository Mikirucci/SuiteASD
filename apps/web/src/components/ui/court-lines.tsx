import { cn } from "@/lib/cn";

/**
 * The lines of a volleyball court, seen from above and cropped by the panel that holds them: the one ornament of the
 * app. Pure decoration for solid blue panels; the parent must be `relative` and `overflow-hidden`.
 */
export function CourtLines({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 90"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      className={cn("pointer-events-none absolute text-white/20", className)}
    >
      {/* 18 x 9 metres, the net in the middle and the attack lines 3 metres from it */}
      <g strokeWidth="1.5">
        <rect x="1" y="1" width="178" height="88" vectorEffect="non-scaling-stroke" />
        <path d="M90 1v88M60 1v88M120 1v88" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}
