import { cn } from "@/lib/utils";
import { HeroNameMarquee, type HeroNameMarqueeProps } from "./HeroNameMarquee";

export interface HeroTypographyLayerProps extends HeroNameMarqueeProps {
  /** Enables subtle opposing ScrollTrigger vertical drift on desktop scroll-out */
  enableScrollDrift?: boolean;
}

/**
 * Isolated foreground hero typography layer (Prompt 12 Sections 13–14).
 *
 * Separates ScrollTrigger vertical drift (`[data-hero-typography-scroll]`) from
 * entrance translation (`[data-hero-marquee-entrance]`) and GSAP marquee horizontal
 * translation (`.marquee-track`) so zero transform writes ever collide.
 *
 * Design Decision (Section 14 — Optional Typography Depth Split):
 * Standard foreground pure-white placement over the portrait torso is intentionally
 * retained because an authentic transparent-cutout portrait of Sumit Thakur is not yet
 * supplied (`portrait.src === null`). Keeping all strokes crisp in foreground guarantees
 * uncompromised legibility and zero duplicate text layers; once a verified transparent
 * cutout portrait arrives, this layer cleanly supports selective foreground/background masking.
 */
export function HeroTypographyLayer({
  enableScrollDrift = true,
  className,
  ...marqueeProps
}: HeroTypographyLayerProps) {
  return (
    <div
      data-hero-typography-layer=""
      data-hero-typography-scroll={enableScrollDrift ? "" : undefined}
      className={cn("w-full", className)}
    >
      <HeroNameMarquee {...marqueeProps} />
    </div>
  );
}
