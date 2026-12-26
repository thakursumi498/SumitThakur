import type { CSSProperties, Ref } from "react";
import { cn } from "@/lib/utils";

export interface MarqueeTextProps {
  ref?: Ref<HTMLDivElement>;
  text: string;
  separator?: string;
  variant?: "hero" | "editorial";
  direction?: "left" | "right";
  durationSeconds?: number;
  pauseOnHover?: boolean;
  paused?: boolean;
  className?: string;
}

/**
 * Clipped horizontal editorial marquee text.
 * - Uses a single accessible text node + aria-hidden clone track so screen readers read it once.
 * - Automatically freezes cleanly under prefers-reduced-motion.
 */
export function MarqueeText({
  ref,
  text,
  separator = "—",
  variant = "hero",
  direction = "left",
  durationSeconds = 28,
  pauseOnHover = false,
  paused = false,
  className,
}: MarqueeTextProps) {
  const typeClass = variant === "hero" ? "type-hero-marquee" : "type-display-md whitespace-nowrap";
  const trackStyle = {
    "--marquee-duration": `${durationSeconds}s`,
  } as CSSProperties;

  return (
    <div
      ref={ref}
      data-marquee-viewport
      className={cn("ds-marquee-viewport w-full overflow-x-clip select-none", className)}
    >
      <div
        data-marquee-track
        data-direction={direction === "right" ? "reverse" : "normal"}
        data-pause-on-hover={pauseOnHover ? "true" : "false"}
        data-paused={paused ? "true" : "false"}
        style={trackStyle}
        className="ds-marquee-track items-center"
      >
        <span className={cn(typeClass, "inline-flex items-center pr-8 md:pr-14")}>
          <span>{text}</span>
          <span aria-hidden="true" className="pl-8 opacity-65 md:pl-14">
            {separator}
          </span>
        </span>
        <span
          aria-hidden="true"
          className={cn(typeClass, "inline-flex items-center pr-8 md:pr-14")}
        >
          <span>{text}</span>
          <span className="pl-8 opacity-65 md:pl-14">{separator}</span>
        </span>
        <span
          aria-hidden="true"
          className={cn(typeClass, "inline-flex items-center pr-8 md:pr-14")}
        >
          <span>{text}</span>
          <span className="pl-8 opacity-65 md:pl-14">{separator}</span>
        </span>
        <span
          aria-hidden="true"
          className={cn(typeClass, "inline-flex items-center pr-8 md:pr-14")}
        >
          <span>{text}</span>
          <span className="pl-8 opacity-65 md:pl-14">{separator}</span>
        </span>
      </div>
    </div>
  );
}
