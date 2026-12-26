"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_TOKENS,
  SplitText,
  waitForFontsReady,
  type SplitTextMode,
} from "@/lib/animations";
import { scrollChoreographyConfig } from "@/lib/motion";
import type { HeadingRevealDirection } from "@/types/motion";
import { cn } from "@/lib/utils";

export interface RevealHeadingProps {
  /** Semantic heading level — never hardcodes h1 across sections (Section 19) */
  as?: "h1" | "h2" | "h3" | "h4";
  id?: string;
  children: ReactNode;
  splitBy?: Extract<SplitTextMode, "lines" | "words">;
  direction?: HeadingRevealDirection;
  trigger?: "scroll" | "mount";
  start?: string;
  duration?: number;
  delay?: number;
  stagger?: number;
  once?: boolean;
  disabled?: boolean;
  className?: string;
}

/**
 * Semantic masked heading reveal powered by GSAP 3.15 SplitText (Phase 8.3 Sections 18–19).
 *
 * - Waits for `document.fonts.ready` before splitting so line breaks measure accurately.
 * - Uses `autoSplit: true` for responsive reflows and `aria: "none"` to preserve native heading semantics.
 * - Reverts DOM cleanly to original heading structure on unmount.
 * - Progressive enhancement: renders 100% readable visible text in SSR HTML, under
 *   `prefers-reduced-motion: reduce`, or if animation initialization fails.
 */
export function RevealHeading({
  as: HeadingTag = "h2",
  id,
  children,
  splitBy = "lines",
  direction = "up",
  trigger = "scroll",
  start = MOTION_TOKENS.scrollTrigger.defaultStart,
  duration = scrollChoreographyConfig.revealDuration,
  delay = 0,
  stagger = scrollChoreographyConfig.staggerDuration,
  once = true,
  disabled = false,
  className,
}: RevealHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const { motionProfile, isReducedMotion } = useAnimationContext();

  const effectiveDisabled =
    disabled || isReducedMotion || motionProfile === "reduced" || !scrollChoreographyConfig.enabled;

  useEffect(() => {
    const el = headingRef.current;
    if (!el || effectiveDisabled) {
      return;
    }

    let cancelled = false;
    let activeTween: gsap.core.Tween | null = null;
    let splitInstance: SplitText | null = null;
    let hasRevealed = false;

    const resolvedDuration = motionProfile === "simplified" ? Math.min(duration, 0.55) : duration;

    const fromVars: gsap.TweenVars =
      direction === "down"
        ? { yPercent: -110 }
        : direction === "left"
          ? { xPercent: 18, opacity: 0 }
          : { yPercent: 112 };

    void waitForFontsReady().then(() => {
      if (cancelled || !el.isConnected) return;
      ensureGsapRegistered();

      splitInstance = SplitText.create(el, {
        type: splitBy === "words" ? "lines,words" : "lines",
        mask: splitBy,
        autoSplit: true,
        aria: "none",
        onSplit(self) {
          activeTween?.scrollTrigger?.kill();
          activeTween?.kill();
          activeTween = null;

          const targets = splitBy === "words" ? self.words : self.lines;
          if (targets.length === 0) return;

          const releaseMasksIfDone = () => {
            if (once && self.masks?.length) {
              gsap.set(self.masks, { overflow: "visible" });
            }
          };

          if (hasRevealed && once) {
            gsap.set(targets, {
              xPercent: 0,
              yPercent: 0,
              opacity: 1,
              clearProps: "transform,opacity",
            });
            releaseMasksIfDone();
            return;
          }

          const rect = el.getBoundingClientRect();
          if (rect.bottom <= 0 || (rect.width === 0 && rect.height === 0)) {
            gsap.set(targets, {
              xPercent: 0,
              yPercent: 0,
              opacity: 1,
              clearProps: "transform,opacity",
            });
            releaseMasksIfDone();
            hasRevealed = true;
            return;
          }

          const alreadyInView = rect.top < window.innerHeight * 0.92 && rect.bottom > 0;
          const playImmediately = trigger === "mount" || alreadyInView;

          try {
            activeTween = gsap.fromTo(targets, fromVars, {
              xPercent: 0,
              yPercent: 0,
              opacity: 1,
              duration: resolvedDuration,
              delay,
              stagger,
              ease: MOTION_TOKENS.easings.entrance,
              clearProps: "transform,opacity",
              onComplete: () => {
                hasRevealed = true;
                releaseMasksIfDone();
              },
              ...(!playImmediately
                ? {
                    scrollTrigger: {
                      trigger: el,
                      start,
                      toggleActions: once ? "play none none none" : "play none none reverse",
                    },
                  }
                : {}),
            });
            return activeTween;
          } catch {
            gsap.set(targets, {
              xPercent: 0,
              yPercent: 0,
              opacity: 1,
              clearProps: "transform,opacity",
            });
            releaseMasksIfDone();
            hasRevealed = true;
            return;
          }
        },
      });
    });

    return () => {
      cancelled = true;
      activeTween?.scrollTrigger?.kill();
      activeTween?.kill();
      activeTween = null;
      if (splitInstance) {
        splitInstance.kill();
        splitInstance.revert();
        splitInstance = null;
      }
    };
  }, [
    effectiveDisabled,
    splitBy,
    direction,
    trigger,
    start,
    duration,
    delay,
    stagger,
    once,
    motionProfile,
  ]);

  return (
    <HeadingTag
      ref={headingRef}
      id={id}
      data-reveal-heading=""
      data-reveal-direction={direction}
      className={cn("relative [display:flow-root]", className)}
    >
      {children}
    </HeadingTag>
  );
}
