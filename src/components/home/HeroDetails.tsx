import { HERO_LAYER_TOKENS } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { HeroDesignation } from "./HeroDesignation";
import { HeroLocation } from "./HeroLocation";

export interface HeroDetailsProps {
  /** "desktop" renders the 3-zone left hanger & right designation; "compact" renders the <1024px bottom bar */
  layout: "desktop" | "compact";
  className?: string;
}

/**
 * Compositional coordinator for Hero location, rotating globe, professional designation,
 * diagonal arrow, and optional verified availability across desktop and mobile/tablet tiers.
 */
export function HeroDetails({ layout, className }: HeroDetailsProps) {
  if (layout === "compact") {
    return (
      <div
        data-hero-details="compact"
        className={cn(
          "pointer-events-auto flex items-end justify-between gap-3 px-[var(--container-padding)] lg:hidden",
          className
        )}
      >
        <HeroDesignation compact />
        <HeroLocation variant="compact" className="shrink-0 pb-0.5" />
      </div>
    );
  }

  return (
    <div
      data-hero-details="desktop"
      className={cn(
        "pointer-events-none absolute inset-0 hidden lg:block",
        HERO_LAYER_TOKENS.foregroundMeta,
        className
      )}
    >
      {/* Left-edge flush Dennis-inspired Location Badge with 3D wireframe globe */}
      <div data-hero-meta-scroll="" className="pointer-events-auto absolute top-[41%] left-0">
        <HeroLocation variant="hanger" />
      </div>

      {/* Right-mid Professional Designation + Editorial Diagonal Arrow + Optional Availability */}
      <div
        data-hero-meta-scroll=""
        className="pointer-events-auto absolute top-[32%] right-[clamp(2rem,4vw,4.5rem)] xl:right-[clamp(4.5rem,8vw,10rem)] 2xl:right-[clamp(8rem,13vw,19rem)]"
      >
        <HeroDesignation />
      </div>
    </div>
  );
}
