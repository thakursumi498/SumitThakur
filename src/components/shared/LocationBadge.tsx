"use client";

import { useRef } from "react";
import { homepageHeroConfig } from "@/config/homepage";
import { cn } from "@/lib/utils";
import { AnimatedGlobe } from "./AnimatedGlobe";

export interface LocationBadgeProps {
  /** "hanger" for desktop flush-left pill; "compact" for mobile/tablet bottom bar; "inline" for utility rows */
  variant?: "hanger" | "compact" | "inline";
  prefix?: string;
  /** Concise visual label for desktop hanger / narrow mobile (e.g. "India") */
  shortLabel?: string;
  /** Full configured location for accessibility & roomier breakpoints (e.g. "Delhi NCR, India") */
  fullLabel?: string;
  showGlobe?: boolean;
  /** Enable 3D wireframe globe rotation (false renders crisp static wireframe) */
  animated?: boolean;
  /** Pause globe animation cleanly at current rotation phase */
  paused?: boolean;
  rotationDuration?: number;
  axialTilt?: number;
  className?: string;
}

/**
 * Dennis Snellenberg-inspired editorial LocationBadge with rotating 3D wireframe globe (Prompt 13).
 *
 * - Desktop `hanger`: Flush-left `#1C1D20` rounded-right pill (`200–220px × 84–96px`), white text
 *   ("Located in / India" visually, full "Located in Delhi NCR, India" for assistive tech), and a
 *   `#999D9E` sphere housing the orthographic 3D `AnimatedGlobe`.
 * - Restrained fine-pointer hover micro-interaction gently accelerates globe spin (`1.85×`) and
 *   scales the sphere (`1.045×`) without pretending to be a clickable button.
 * - Mobile/tablet `compact`: Unobtrusive circular animated globe + responsive label with zero
 *   duplicate screen-reader text.
 */
export function LocationBadge({
  variant = "hanger",
  prefix = homepageHeroConfig.location.prefix,
  shortLabel = homepageHeroConfig.location.shortLabel,
  fullLabel = homepageHeroConfig.location.fullLabel,
  showGlobe = homepageHeroConfig.location.showGlobe,
  animated = homepageHeroConfig.globe.animationEnabled,
  paused = false,
  rotationDuration = homepageHeroConfig.globe.rotationDuration,
  axialTilt = homepageHeroConfig.globe.axialTilt,
  className,
}: LocationBadgeProps) {
  const hoverSpeedRef = useRef(1);

  const handlePointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    hoverSpeedRef.current = 1.85;
  };

  const handlePointerLeave = () => {
    hoverSpeedRef.current = 1;
  };

  if (variant === "inline") {
    return (
      <div
        data-location-badge="inline"
        className={cn(
          "type-body-sm inline-flex items-center gap-2.5 text-[var(--color-text-primary)]",
          className
        )}
      >
        {showGlobe ? (
          <AnimatedGlobe
            size={20}
            animated={animated}
            paused={paused}
            rotationDuration={rotationDuration}
            axialTilt={axialTilt}
            className="text-[var(--color-text-secondary)]"
          />
        ) : null}
        <span>
          {prefix ? <span className="text-[var(--color-text-secondary)]">{prefix} </span> : null}
          <span>{fullLabel}</span>
        </span>
      </div>
    );
  }

  if (variant === "compact") {
    return (
      <div
        data-location-badge="compact"
        className={cn(
          "inline-flex items-center gap-2.5 md:rounded-[var(--radius-full)] md:bg-[var(--color-charcoal)] md:py-2 md:pr-5 md:pl-2.5",
          className
        )}
      >
        {showGlobe ? (
          <span
            aria-hidden="true"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-charcoal)] text-[var(--color-white)] md:h-12 md:w-12 md:bg-[var(--color-neutral-grey)]"
          >
            <AnimatedGlobe
              size={homepageHeroConfig.globe.mobileSize}
              strokeColor={homepageHeroConfig.globe.strokeColor}
              animated={animated}
              paused={paused}
              rotationDuration={rotationDuration}
              axialTilt={axialTilt}
            />
          </span>
        ) : null}

        {/* 375px–419px: short label hidden from AT so full sr-only string is announced once */}
        <div
          aria-hidden="true"
          className="hidden leading-tight min-[375px]:block min-[420px]:hidden"
        >
          <p className="text-[11px] text-white/80">{prefix}</p>
          <p className="text-xs font-medium text-[var(--color-white)]">{shortLabel}</p>
        </div>

        {/* >= 420px & tablet: full verified professional location */}
        <div className="hidden leading-tight min-[420px]:block">
          <p className="text-[11px] text-white/80">{prefix}</p>
          <p className="text-xs font-medium text-[var(--color-white)] md:text-sm">{fullLabel}</p>
        </div>

        <span className="sr-only min-[420px]:hidden">
          {prefix} {fullLabel}
        </span>
      </div>
    );
  }

  return (
    <div
      data-location-badge="hanger"
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn("location-badge-hanger", className)}
    >
      {/* Screen readers announce full configured location ("Located in Delhi NCR, India") */}
      <span className="sr-only">
        {prefix} {fullLabel}
      </span>

      <div aria-hidden="true" className="location-badge-label flex flex-col leading-snug">
        <span className="text-[13px] font-normal text-white/85">{prefix}</span>
        <span className="text-[15px] font-medium tracking-[-0.01em] text-[var(--color-white)] xl:text-[16px]">
          {shortLabel}
        </span>
      </div>

      {showGlobe ? (
        <span
          aria-hidden="true"
          className="location-badge-sphere h-[3.625rem] w-[3.625rem] xl:h-[4.125rem] xl:w-[4.125rem]"
        >
          <AnimatedGlobe
            size={homepageHeroConfig.globe.size}
            strokeColor={homepageHeroConfig.globe.strokeColor}
            animated={animated}
            paused={paused}
            rotationDuration={rotationDuration}
            axialTilt={axialTilt}
            speedMultiplierRef={hoverSpeedRef}
          />
        </span>
      ) : null}
    </div>
  );
}
