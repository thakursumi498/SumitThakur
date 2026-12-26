"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import {
  createSplitTextReveal,
  MOTION_TOKENS,
  waitForFontsReady,
  type GsapEasingName,
  type SplitTextMode,
} from "@/lib/animations";
import { useAnimationContext } from "./AnimationProvider";
import { cn } from "@/lib/utils";

export interface SplitTextRevealProps {
  children: ReactNode;
  as?: ElementType;
  splitBy?: SplitTextMode;
  masked?: boolean;
  trigger?: "scroll" | "mount";
  start?: string;
  duration?: number;
  delay?: number;
  stagger?: number;
  easing?: GsapEasingName | string;
  once?: boolean;
  disabled?: boolean;
  replayKey?: number;
  className?: string;
}

/**
 * Production GSAP 3.15 SplitText reveal primitive.
 * - Uses native SplitText `mask`, responsive `autoSplit`, and `aria: "auto"` screen-reader safety.
 * - Waits for web fonts (`document.fonts.ready`) before splitting to prevent layout shifts.
 * - Reverts and kills SplitText instances cleanly on unmount.
 * - Leaves original semantic DOM untouched under `prefers-reduced-motion: reduce`.
 */
export function SplitTextReveal({
  children,
  as: Component = "div",
  splitBy = "lines",
  masked = true,
  trigger = "scroll",
  start = MOTION_TOKENS.scrollTrigger.defaultStart,
  duration = MOTION_TOKENS.durations.reveal,
  delay = 0,
  stagger,
  easing = "entrance",
  once = MOTION_TOKENS.scrollTrigger.once,
  disabled = false,
  replayKey = 0,
  className,
}: SplitTextRevealProps) {
  const elementRef = useRef<HTMLElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useEffect(() => {
    const el = elementRef.current;
    if (!el || disabled || motionProfile === "reduced") {
      return;
    }

    let cancelled = false;
    let cleanupSplit: (() => void) | null = null;

    const resolvedEase =
      easing in MOTION_TOKENS.easings ? MOTION_TOKENS.easings[easing as GsapEasingName] : easing;

    const resolvedSplitBy: SplitTextMode =
      motionProfile === "simplified" && splitBy === "chars" ? "words" : splitBy;

    void waitForFontsReady().then(() => {
      if (cancelled || !el.isConnected) {
        return;
      }

      cleanupSplit = createSplitTextReveal(el, {
        splitBy: resolvedSplitBy,
        masked,
        trigger,
        start,
        duration: motionProfile === "simplified" ? Math.min(duration, 0.55) : duration,
        delay,
        stagger,
        ease: resolvedEase,
        once,
      });
    });

    return () => {
      cancelled = true;
      cleanupSplit?.();
      cleanupSplit = null;
    };
  }, [
    splitBy,
    masked,
    trigger,
    start,
    duration,
    delay,
    stagger,
    easing,
    once,
    disabled,
    motionProfile,
    replayKey,
  ]);

  return (
    <Component
      ref={elementRef}
      data-split-reveal="active"
      data-split-by={splitBy}
      data-split-mask={masked ? "true" : "false"}
      className={cn("relative", className)}
    >
      {children}
    </Component>
  );
}
