"use client";

import { useEffect, useState, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { homepageIntroductionMotionConfig } from "@/config/homepage";
import {
  createButtonScrollParallax,
  createIntroductionReveal,
  waitForFontsReady,
} from "@/lib/animations";

export interface UseIntroductionAnimationOptions {
  sectionRef: RefObject<HTMLElement | null>;
  statementRef: RefObject<HTMLElement | null>;
  descriptionRef: RefObject<HTMLElement | null>;
  parallaxRef: RefObject<HTMLElement | null>;
  actionRevealRef?: RefObject<HTMLElement | null>;
  /** Disable all motion cleanly (e.g., dev reduced-motion preview card) */
  disabled?: boolean;
  /** Disable only button scroll parallax (e.g., compact preview frames) */
  disableParallax?: boolean;
  /** Play reveal immediately on mount/replay instead of waiting for ScrollTrigger */
  playImmediately?: boolean;
  /** Increment to cleanly replay the coordinated reveal timeline in dev playground */
  replayKey?: number;
}

export interface UseIntroductionAnimationResult {
  lineCount: number;
  isRevealed: boolean;
  isParallaxActive: boolean;
  isReducedMotion: boolean;
}

/**
 * Coordinates the Personal Introduction section's GSAP lifecycle (Prompt 14):
 * 1. Waits for `DM Sans` web fonts (`document.fonts.ready`).
 * 2. Runs ONE unified GSAP timeline combining responsive `SplitText` masked line
 *    emergence with the delayed supporting paragraph reveal.
 * 3. Attaches isolated ScrollTrigger vertical parallax exclusively on the circular
 *    CTA's outermost wrapper on fine-pointer desktops (disabled on touch & reduced motion).
 * 4. Guarantees clean teardown across React Strict Mode, resizing, route transitions,
 *    and live `prefers-reduced-motion` toggles.
 */
export function useIntroductionAnimation({
  sectionRef,
  statementRef,
  descriptionRef,
  parallaxRef,
  actionRevealRef,
  disabled = false,
  disableParallax = false,
  playImmediately = false,
  replayKey = 0,
}: UseIntroductionAnimationOptions): UseIntroductionAnimationResult {
  const { motionProfile, capabilities, isReducedMotion } = useAnimationContext();
  const [lineCount, setLineCount] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);

  const effectiveReduced = disabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const canParallax =
    !effectiveReduced &&
    !disableParallax &&
    !isSimplified &&
    capabilities.hasFinePointer &&
    capabilities.canHover;

  // 1. Coordinated SplitText masked line reveal + supporting paragraph timeline
  useEffect(() => {
    const section = sectionRef.current;
    const statement = statementRef.current;
    const description = descriptionRef.current;
    const actionReveal = actionRevealRef?.current ?? null;

    if (!section || !statement || effectiveReduced) {
      return;
    }

    let cancelled = false;
    let cleanupReveal: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !section.isConnected || !statement.isConnected) {
        return;
      }

      try {
        cleanupReveal = createIntroductionReveal(
          {
            section,
            statement,
            description,
            actionReveal,
          },
          {
            revealDuration: homepageIntroductionMotionConfig.revealDuration,
            lineStagger: homepageIntroductionMotionConfig.lineStagger,
            triggerPosition: homepageIntroductionMotionConfig.triggerPosition,
            descriptionDelay: homepageIntroductionMotionConfig.descriptionDelay,
            descriptionDuration: homepageIntroductionMotionConfig.descriptionDuration,
            descriptionDistancePx: homepageIntroductionMotionConfig.descriptionDistancePx,
            simplified: isSimplified,
            playImmediately,
            onLinesMeasured: (count) => {
              if (!cancelled) setLineCount(count);
            },
            onRevealStateChange: (revealed) => {
              if (!cancelled) setIsRevealed(revealed);
            },
          }
        );
      } catch {
        // Defensive fallback: if animation initialization fails, keep all content visible
        if (!cancelled) setIsRevealed(true);
      }
    });

    return () => {
      cancelled = true;
      cleanupReveal?.();
      cleanupReveal = null;
    };
  }, [
    sectionRef,
    statementRef,
    descriptionRef,
    actionRevealRef,
    effectiveReduced,
    isSimplified,
    playImmediately,
    replayKey,
  ]);

  // 2. Isolated desktop ScrollTrigger parallax strictly on the circular button's outer wrapper
  useEffect(() => {
    const section = sectionRef.current;
    const parallaxEl = parallaxRef.current;
    if (!section || !parallaxEl || !canParallax) {
      return;
    }

    const cleanupParallax = createButtonScrollParallax(section, parallaxEl, {
      distancePx: homepageIntroductionMotionConfig.buttonParallaxPx,
      scrub: 0.75,
      disabled: !canParallax,
    });

    return () => {
      cleanupParallax();
    };
  }, [sectionRef, parallaxRef, canParallax]);

  return {
    lineCount,
    isRevealed: effectiveReduced ? true : isRevealed,
    isParallaxActive: canParallax,
    isReducedMotion: effectiveReduced,
  };
}
