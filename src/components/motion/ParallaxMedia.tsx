"use client";

import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";
import {
  computeOverscanParallaxScale,
  PARALLAX_STRENGTH_PERCENT,
  scrollChoreographyConfig,
} from "@/lib/motion";
import type { ParallaxAxis, ParallaxStrength } from "@/types/motion";
import { cn } from "@/lib/utils";

export interface ParallaxMediaProps {
  src: string;
  alt: string;
  /** CSS aspect ratio frame (e.g. "16 / 10", "4 / 3", "4 / 5") */
  aspectRatio?: string;
  /** Subtle (6%), Standard (10%), or Cinematic (15%) travel range */
  intensity?: ParallaxStrength;
  /** Vertical or horizontal scrubbed translation axis */
  direction?: ParallaxAxis;
  /** Disable parallax automatically on touch/mobile devices (default: true) */
  disableOnTouch?: boolean;
  sizes?: string;
  quality?: number;
  priority?: boolean;
  blurDataURL?: string;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  backgroundColor?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable overscan-safe cinematic image parallax component (Phase 8.3 Section 16).
 *
 * - Animates GPU transform only (`yPercent` / `xPercent`) inside an overflow-clipped aspect box.
 * - Automatically computes safe overscan scale via `computeOverscanParallaxScale` so image
 *   translation NEVER exposes empty edges or background seams.
 * - Renders standard optimized Next.js `<Image>` immediately with clean reduced-motion and
 *   coarse-pointer fallbacks.
 */
export function ParallaxMedia({
  src,
  alt,
  aspectRatio = "16 / 10",
  intensity = "subtle",
  direction = "vertical",
  disableOnTouch = true,
  sizes = "(max-width: 768px) 94vw, (max-width: 1440px) 72vw, 960px",
  quality = 85,
  priority = false,
  blurDataURL,
  objectFit = "cover",
  objectPosition,
  backgroundColor = "var(--color-charcoal)",
  disabled = false,
  className,
}: ParallaxMediaProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const { motionProfile, isReducedMotion, capabilities } = useAnimationContext();

  const canParallax =
    !disabled &&
    !hasError &&
    scrollChoreographyConfig.enabled &&
    !isReducedMotion &&
    motionProfile !== "reduced" &&
    objectFit === "cover" &&
    (!disableOnTouch || (!capabilities.isTouchDevice && motionProfile !== "simplified"));

  useGSAP(
    () => {
      const frame = frameRef.current;
      const layer = layerRef.current;
      if (!frame || !layer || !canParallax) {
        return;
      }

      ensureGsapRegistered();

      const rawPercent = PARALLAX_STRENGTH_PERCENT[intensity];
      const effectivePercent = motionProfile === "simplified" ? rawPercent * 0.5 : rawPercent;
      const scale = computeOverscanParallaxScale(effectivePercent);
      const halfTravel = effectivePercent / 2;

      const fromVars: gsap.TweenVars =
        direction === "horizontal"
          ? { xPercent: -halfTravel, scale }
          : { yPercent: -halfTravel, scale };

      const toVars: gsap.TweenVars =
        direction === "horizontal"
          ? { xPercent: halfTravel, scale, ease: "none" }
          : { yPercent: halfTravel, scale, ease: "none" };

      gsap.fromTo(layer, fromVars, {
        ...toVars,
        scrollTrigger: {
          trigger: frame,
          start: "top bottom",
          end: "bottom top",
          scrub: scrollChoreographyConfig.scrubIntensity,
          invalidateOnRefresh: true,
        },
      });
    },
    {
      scope: frameRef,
      dependencies: [canParallax, intensity, direction, motionProfile],
      revertOnUpdate: true,
    }
  );

  const frameStyle: CSSProperties = {
    aspectRatio,
    backgroundColor,
  };

  const useBlur = Boolean(blurDataURL && src && !src.startsWith("data:"));

  return (
    <div
      ref={frameRef}
      data-parallax-media=""
      data-parallax-active={canParallax ? "true" : "false"}
      data-parallax-axis={direction}
      style={frameStyle}
      className={cn("relative w-full overflow-hidden", className)}
    >
      <div ref={layerRef} className="relative h-full w-full">
        {hasError ? (
          <div className="pm-image-fallback" role="img" aria-label={alt}>
            {alt}
          </div>
        ) : (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            quality={quality}
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            placeholder={useBlur ? "blur" : undefined}
            blurDataURL={useBlur ? blurDataURL : undefined}
            className={objectFit === "contain" ? "object-contain" : "object-cover"}
            style={objectPosition ? { objectPosition } : undefined}
            onError={() => setHasError(true)}
          />
        )}
      </div>
    </div>
  );
}
