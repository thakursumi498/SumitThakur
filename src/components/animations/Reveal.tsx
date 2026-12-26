"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import {
  ensureGsapRegistered,
  getRevealPreset,
  gsap,
  MOTION_TOKENS,
  resolveScrollRevealPreset,
  useGSAP,
  type GsapEasingName,
  type RevealVariant,
  type ScrollRevealPresetName,
} from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface RevealProps {
  children: ReactNode;
  as?: ElementType;
  /** Optional standardized editorial scroll reveal preset (Prompt 07 Section 13) */
  preset?: ScrollRevealPresetName;
  variant?: RevealVariant;
  duration?: number;
  delay?: number;
  distance?: number;
  easing?: GsapEasingName | string;
  trigger?: "scroll" | "mount";
  start?: string;
  once?: boolean;
  disabled?: boolean;
  /** Incrementing key to cleanly replay the animation inside dev playgrounds. */
  replayKey?: number;
  className?: string;
}

/**
 * Reusable GSAP reveal primitive supporting both granular variants and the
 * eight standardized editorial scroll reveal presets.
 * Content starts naturally visible in SSR HTML and remains accessible if JS fails
 * or when prefers-reduced-motion is active.
 */
export function Reveal({
  children,
  as: Component = "div",
  preset,
  variant = "slide-up",
  duration,
  delay = 0,
  distance = 36,
  easing,
  trigger = "scroll",
  start,
  once = MOTION_TOKENS.scrollTrigger.once,
  disabled = false,
  replayKey = 0,
  className,
}: RevealProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const target = containerRef.current;
      if (!target || disabled || motionProfile === "reduced") {
        return;
      }

      ensureGsapRegistered();

      const resolvedCustomEase =
        easing !== undefined
          ? easing in MOTION_TOKENS.easings
            ? MOTION_TOKENS.easings[easing as GsapEasingName]
            : easing
          : undefined;

      if (preset) {
        const resolved = resolveScrollRevealPreset(preset, motionProfile, {
          duration,
          delay,
          ease: resolvedCustomEase,
          start,
        });

        gsap.fromTo(target, resolved.from, {
          ...resolved.to,
          scrollTrigger:
            trigger === "scroll"
              ? {
                  trigger: target,
                  start: resolved.start,
                  toggleActions: once ? "play none none none" : "play none none reverse",
                }
              : undefined,
        });
        return;
      }

      const baseDuration = duration ?? MOTION_TOKENS.durations.reveal;
      const resolvedEase = resolvedCustomEase ?? MOTION_TOKENS.easings.entrance;
      const resolvedDistance = motionProfile === "simplified" ? Math.min(distance, 20) : distance;
      const resolvedDuration =
        motionProfile === "simplified" ? Math.min(baseDuration, 0.55) : baseDuration;

      const resolvedVars = getRevealPreset(variant, {
        distance: resolvedDistance,
        duration: resolvedDuration,
        delay,
        ease: resolvedEase,
      });

      gsap.fromTo(target, resolvedVars.from, {
        ...resolvedVars.to,
        scrollTrigger:
          trigger === "scroll"
            ? {
                trigger: target,
                start: start ?? MOTION_TOKENS.scrollTrigger.defaultStart,
                toggleActions: once ? "play none none none" : "play none none reverse",
              }
            : undefined,
      });
    },
    {
      scope: containerRef,
      dependencies: [
        preset,
        variant,
        duration,
        delay,
        distance,
        easing,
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

  const shouldClip = variant === "mask" || preset === "masked-image";

  return (
    <Component
      ref={containerRef}
      data-reveal={preset ?? variant}
      className={cn(shouldClip ? "overflow-hidden" : undefined, className)}
    >
      {children}
    </Component>
  );
}
