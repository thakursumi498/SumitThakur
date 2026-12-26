"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_TOKENS,
  resolveScrollRevealPreset,
  useGSAP,
  type GsapEasingName,
  type ScrollRevealPresetName,
} from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface StaggerRevealProps {
  children: ReactNode;
  as?: ElementType;
  /** Optional standardized editorial scroll reveal preset (e.g. "staggered-list", "metadata") */
  preset?: ScrollRevealPresetName;
  /** Optional scoped selector inside this container; defaults to direct children. */
  childSelector?: string;
  direction?: "up" | "down" | "left" | "right" | "fade";
  stagger?: number;
  duration?: number;
  delay?: number;
  distance?: number;
  easing?: GsapEasingName | string;
  trigger?: "scroll" | "mount";
  start?: string;
  reverse?: boolean;
  once?: boolean;
  disabled?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Scoped GSAP stagger reveal for lists, rows, timeline entries, nav groups, and fields.
 * Never queries global document selectors; strictly scoped inside containerRef.
 */
export function StaggerReveal({
  children,
  as: Component = "div",
  preset,
  childSelector,
  direction = "up",
  stagger,
  duration,
  delay = 0,
  distance = 28,
  easing,
  trigger = "scroll",
  start,
  reverse = false,
  once = MOTION_TOKENS.scrollTrigger.once,
  disabled = false,
  replayKey = 0,
  className,
}: StaggerRevealProps) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container || disabled || motionProfile === "reduced") {
        return;
      }

      ensureGsapRegistered();

      const targets = childSelector
        ? Array.from(container.querySelectorAll<HTMLElement>(childSelector))
        : Array.from(container.children);

      if (targets.length === 0) {
        return;
      }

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
          stagger,
        });

        gsap.fromTo(targets, resolved.from, {
          ...resolved.to,
          stagger: reverse ? { each: resolved.stagger, from: "end" } : resolved.stagger,
          scrollTrigger:
            trigger === "scroll"
              ? {
                  trigger: container,
                  start: resolved.start,
                  toggleActions: once ? "play none none none" : "play none none reverse",
                }
              : undefined,
        });
        return;
      }

      const baseStagger = stagger ?? MOTION_TOKENS.staggers.list;
      const baseDuration = duration ?? MOTION_TOKENS.durations.reveal;
      const resolvedDistance = motionProfile === "simplified" ? Math.min(distance, 16) : distance;
      const resolvedDuration =
        motionProfile === "simplified" ? Math.min(baseDuration, 0.5) : baseDuration;
      const resolvedEase = resolvedCustomEase ?? MOTION_TOKENS.easings.entrance;

      const fromVars: gsap.TweenVars = { opacity: 0 };
      if (direction === "up") fromVars.y = resolvedDistance;
      if (direction === "down") fromVars.y = -resolvedDistance;
      if (direction === "left") fromVars.x = resolvedDistance;
      if (direction === "right") fromVars.x = -resolvedDistance;

      gsap.fromTo(targets, fromVars, {
        opacity: 1,
        x: 0,
        y: 0,
        duration: resolvedDuration,
        delay,
        ease: resolvedEase,
        stagger: reverse ? { each: baseStagger, from: "end" } : baseStagger,
        clearProps: "transform,opacity",
        scrollTrigger:
          trigger === "scroll"
            ? {
                trigger: container,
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
        childSelector,
        direction,
        stagger,
        duration,
        delay,
        distance,
        easing,
        trigger,
        start,
        reverse,
        once,
        disabled,
        motionProfile,
        replayKey,
      ],
      revertOnUpdate: true,
    }
  );

  return (
    <Component
      ref={containerRef}
      data-stagger-reveal={preset ?? direction}
      className={cn(className)}
    >
      {children}
    </Component>
  );
}
