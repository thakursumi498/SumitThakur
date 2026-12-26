import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { AnimatedGlobe } from "./AnimatedGlobe";

export interface LocationIndicatorProps {
  /** Override location display text; defaults to centralized siteConfig.location.display. */
  location?: string;
  prefix?: string;
  showGlobe?: boolean;
  /** Enable subtle 3D rotation on the wireframe globe (defaults to true for hanger, false inline). */
  animated?: boolean;
  /** "inline" for headers/footers/contact; "hanger" for Dennis-style hero pill tab. */
  variant?: "inline" | "hanger";
  className?: string;
}

/**
 * Configuration-driven geographic indicator reusing the single `AnimatedGlobe` primitive
 * (never requests browser geolocation).
 */
export function LocationIndicator({
  location = siteConfig.location.display,
  prefix = "Located in",
  showGlobe = true,
  animated,
  variant = "inline",
  className,
}: LocationIndicatorProps) {
  const isGlobeAnimated = animated ?? variant === "hanger";

  if (variant === "hanger") {
    return (
      <div
        data-location-hanger
        className={cn(
          "inline-flex items-center gap-5 rounded-r-[var(--radius-full)] bg-[var(--color-charcoal)] py-3.5 pr-4 pl-6 text-[var(--color-white)]",
          className
        )}
      >
        <div className="flex flex-col leading-snug">
          <span className="type-caption text-[var(--color-muted-light-text)]">{prefix}</span>
          <span className="type-body-sm font-medium text-[var(--color-white)]">{location}</span>
        </div>
        {showGlobe ? (
          <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-neutral-grey)] text-[var(--color-white)]">
            <AnimatedGlobe size={28} animated={isGlobeAnimated} />
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <div
      data-location-indicator
      className={cn(
        "type-body-sm inline-flex items-center gap-2.5 text-[var(--color-text-primary)]",
        className
      )}
    >
      {showGlobe ? (
        <AnimatedGlobe
          size={18}
          animated={isGlobeAnimated}
          className="text-[var(--color-text-secondary)]"
        />
      ) : null}
      <span>
        {prefix ? <span className="text-[var(--color-text-secondary)]">{prefix} </span> : null}
        <span>{location}</span>
      </span>
    </div>
  );
}
