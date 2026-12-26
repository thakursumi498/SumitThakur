"use client";

import { useRef, type ReactNode } from "react";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface ImageRevealProps {
  children: ReactNode;
  direction?: "up" | "down" | "left" | "right" | "fade" | "scale";
  /** Optional subtle inner scale from initialScale -> 1 on reveal. */
  initialScale?: number;
  /** Optional scroll-linked vertical parallax percentage (0 disables). */
  parallaxSpeed?: number;
  duration?: number;
  delay?: number;
  trigger?: "scroll" | "mount";
  start?: string;
  once?: boolean;
  disabled?: boolean;
  replayKey?: number;
  className?: string;
}

function getClipInset(direction: ImageRevealProps["direction"]): string | null {
  switch (direction) {
    case "up":
      return "inset(100% 0% 0% 0%)";
    case "down":
      return "inset(0% 0% 100% 0%)";
    case "left":
      return "inset(0% 0% 0% 100%)";
    case "right":
      return "inset(0% 100% 0% 0%)";
    default:
      return null;
  }
}

/**
 * Editorial masked image reveal with subtle inner scale and optional ScrollTrigger parallax.
 * Preserves aspect ratio with zero CLS and stays fully visible under reduced motion or no-JS.
 */
export function ImageReveal({
  children,
  direction = "up",
  initialScale = 1.08,
  parallaxSpeed = 0,
  duration = MOTION_TOKENS.durations.cinematic,
  delay = 0,
  trigger = "scroll",
  start = MOTION_TOKENS.scrollTrigger.defaultStart,
  once = MOTION_TOKENS.scrollTrigger.once,
  disabled = false,
  replayKey = 0,
  className,
}: ImageRevealProps) {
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

      ensureGsapRegistered();

      const resolvedDuration = motionProfile === "simplified" ? Math.min(duration, 0.65) : duration;

      const clipFrom = getClipInset(direction);
      const scrollTriggerConfig =
        trigger === "scroll"
          ? {
              trigger: outer,
              start,
              toggleActions: once ? "play none none none" : "play none none reverse",
            }
          : undefined;

      const tl = gsap.timeline({ scrollTrigger: scrollTriggerConfig });

      if (clipFrom) {
        tl.fromTo(
          outer,
          { clipPath: clipFrom },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: resolvedDuration,
            delay,
            ease: MOTION_TOKENS.easings.cinematic,
            clearProps: "clipPath",
          },
          0
        );
      } else {
        tl.fromTo(
          outer,
          { opacity: 0 },
          {
            opacity: 1,
            duration: resolvedDuration,
            delay,
            ease: MOTION_TOKENS.easings.entrance,
            clearProps: "opacity",
          },
          0
        );
      }

      if (initialScale > 1 && direction !== "fade") {
        tl.fromTo(
          inner,
          { scale: motionProfile === "simplified" ? 1.03 : initialScale },
          {
            scale: 1,
            duration: resolvedDuration * 1.1,
            delay,
            ease: MOTION_TOKENS.easings.cinematic,
            ...(parallaxSpeed > 0 ? {} : { clearProps: "transform" }),
          },
          0
        );
      }

      // Optional subtle vertical parallax on full-motion desktop devices only
      if (parallaxSpeed > 0 && motionProfile === "full") {
        const range = Math.min(12, Math.max(4, parallaxSpeed * 100));
        gsap.fromTo(
          inner,
          { yPercent: -range / 2 },
          {
            yPercent: range / 2,
            ease: "none",
            scrollTrigger: {
              trigger: outer,
              start: "top bottom",
              end: "bottom top",
              scrub: MOTION_TOKENS.scrollTrigger.scrubSmooth,
            },
          }
        );
      }
    },
    {
      scope: outerRef,
      dependencies: [
        direction,
        initialScale,
        parallaxSpeed,
        duration,
        delay,
        trigger,
        start,
        once,
        disabled,
        motionProfile,
        replayKey,
      ],
      revertOnUpdate: true,
    }
  );

  return (
    <div
      ref={outerRef}
      data-image-reveal="active"
      data-reveal-direction={direction}
      className={cn("relative overflow-hidden", className)}
    >
      <div ref={innerRef} className="h-full w-full">
        {children}
      </div>
    </div>
  );
}
