"use client";

import { useRef, type ReactNode } from "react";
import {
  ensureGsapRegistered,
  getParallaxRangePercent,
  gsap,
  MOTION_TOKENS,
  useGSAP,
  type ParallaxIntensity,
} from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface ParallaxProps {
  children: ReactNode;
  /** Subtle (~6%), Standard (~10%), or Cinematic (~15%) parallax travel range */
  intensity?: ParallaxIntensity;
  /** Vertical (default) or horizontal parallax axis */
  direction?: "vertical" | "horizontal";
  /** Background vs foreground opposing depth separation */
  layer?: "background" | "foreground";
  /** ScrollTrigger start position (default: "top bottom") */
  start?: string;
  /** ScrollTrigger end position (default: "bottom top") */
  end?: string;
  /** ScrollTrigger scrub damping (default: MOTION_TOKENS.scrollTrigger.scrubSmooth) */
  scrub?: number | boolean;
  /** Automatically scales inner content slightly when clipped so parallax never exposes blank gaps */
  bleed?: boolean;
  /** Disable parallax on touch / coarse-pointer devices for smooth native mobile scrolling */
  disableOnTouch?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * GSAP ScrollTrigger scrubbed parallax container (Dennis Snellenberg editorial depth).
 * Automatically disables under reduced motion and (by default) on coarse-pointer touch devices.
 * Always keep text captions outside `<Parallax bleed>` so clipping affects only the media frame.
 */
export function Parallax({
  children,
  intensity = "standard",
  direction = "vertical",
  layer = "background",
  start = "top bottom",
  end = "bottom top",
  scrub = MOTION_TOKENS.scrollTrigger.scrubSmooth,
  bleed = true,
  disableOnTouch = true,
  disabled = false,
  className,
}: ParallaxProps) {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const outer = outerRef.current;
      const inner = innerRef.current;
      if (!outer || !inner || disabled || motionProfile === "reduced") {
        return;
      }

      if (disableOnTouch && motionProfile === "simplified") {
        return;
      }

      ensureGsapRegistered();

      const rawRange = getParallaxRangePercent(intensity);
      const range = motionProfile === "simplified" ? rawRange * 0.45 : rawRange;
      const sign = layer === "foreground" ? -1 : 1;
      // 1.15× margin ensures edges stay 100% covered across rounded pixel boundaries
      const scaleFactor = bleed ? Number((1 + (range * 1.15) / 100).toFixed(4)) : 1;

      const fromVars: gsap.TweenVars =
        direction === "vertical"
          ? { yPercent: (-range / 2) * sign, scale: scaleFactor }
          : { xPercent: (-range / 2) * sign, scale: scaleFactor };

      const toVars: gsap.TweenVars =
        direction === "vertical"
          ? { yPercent: (range / 2) * sign, scale: scaleFactor, ease: "none" }
          : { xPercent: (range / 2) * sign, scale: scaleFactor, ease: "none" };

      gsap.fromTo(inner, fromVars, {
        ...toVars,
        scrollTrigger: {
          trigger: outer,
          start,
          end,
          scrub,
        },
      });
    },
    {
      scope: outerRef,
      dependencies: [
        intensity,
        direction,
        layer,
        start,
        end,
        scrub,
        bleed,
        disableOnTouch,
        disabled,
        motionProfile,
      ],
      revertOnUpdate: true,
    }
  );

  return (
    <div
      ref={outerRef}
      data-parallax={intensity}
      data-parallax-axis={direction}
      data-parallax-layer={layer}
      className={cn("relative", bleed ? "overflow-hidden" : undefined, className)}
    >
      <div ref={innerRef} className="h-full w-full">
        {children}
      </div>
    </div>
  );
}
