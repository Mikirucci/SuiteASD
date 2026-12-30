import Image from "next/image";
import type { ReactNode } from "react";
import type { Screen } from "@/content/screens";
import { cn } from "@/lib/cn";

interface FrameProps {
  screen: Screen;
  alt: string;
  /** `sizes` attribute of the image: tells the browser which width to download. */
  sizes: string;
  /** Marks the image as the likely largest paint of the page. */
  priority?: boolean;
  className?: string;
}

/** A photograph of the platform on desktop, in a plain rounded window with a soft blue shadow. */
export function BrowserFrame({ screen, alt, sizes, priority, className }: FrameProps) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-line bg-surface shadow-raised", className)}>
      <Image
        src={screen.src}
        width={screen.width}
        height={screen.height}
        alt={alt}
        sizes={sizes}
        priority={priority}
        fetchPriority={priority ? "high" : undefined}
        className="h-auto w-full"
      />
    </div>
  );
}

/**
 * A drawn smartphone with its dynamic island and side keys; whatever goes inside is clipped to the screen. 9:19.5 like
 * the photographs taken at 390x844. Its width is the width of the container.
 */
export function PhoneDevice({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative aspect-[9/19.5] rounded-[16%/7.4%] bg-ink-900 p-[3%] shadow-overlay ring-1 ring-ink-900/10", className)}>
      <span aria-hidden="true" className="absolute -left-[1.2%] top-[17%] h-[4.5%] w-[1.6%] rounded-l-sm bg-ink-700" />
      <span aria-hidden="true" className="absolute -left-[1.2%] top-[24%] h-[8%] w-[1.6%] rounded-l-sm bg-ink-700" />
      <span aria-hidden="true" className="absolute -right-[1.2%] top-[22%] h-[10%] w-[1.6%] rounded-r-sm bg-ink-700" />
      <div className="relative h-full overflow-hidden rounded-[14.4%/6.4%] bg-surface">
        {children}
        <span aria-hidden="true" className="absolute left-1/2 top-[1.6%] z-10 h-[2.6%] w-[27%] -translate-x-1/2 rounded-full bg-ink-950" />
      </div>
    </div>
  );
}
