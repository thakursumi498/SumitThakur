"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import type { HeroParallaxIntensity } from "@/config/homepage";
import {
  createHeroEntranceTimeline,
  createHeroScrollParallax,
  HERO_MOTION_CONFIG,
  prepareHeroInitialState,
  settleHeroImmediately,
  type HeroEntranceTargets,
} from "@/lib/animations";

export interface UseHeroAnimationOptions {
  enableScrollParallax?: boolean;
  parallaxIntensity?: HeroParallaxIntensity;
}

export interface UseHeroAnimationResult {
  /** True once entrance has settled (or immediately under reduced motion) so marquee drift activates cleanly */
  isEntranceComplete: boolean;
  isReducedMotion: boolean;
  isSimplified: boolean;
}

/**
 * Coordinates the homepage hero entrance timeline and layered scroll-out parallax with:
 * - Preloader handoff (`exiting` overlap on first visit, immediate start on returning visits)
 * - PageTransitionProvider coordination (holds entrance cleanly during outbound transitions)
 * - React 19 Strict Mode & SPA-return safety
 * - Reduced-motion immediate reveal and bounded 1800ms fail-safe recovery
 */
export function useHeroAnimation(
  heroRef: RefObject<HTMLElement | null>,
  options: UseHeroAnimationOptions = {}
): UseHeroAnimationResult {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const {
    state: preloaderState,
    isActive: isPreloaderActive,
    isComplete: isPreloaderComplete,
  } = usePreloaderContext();
  const { phase: transitionPhase } = usePageTransition();

  const [isEntranceComplete, setIsEntranceComplete] = useState(false);
  const hasPlayedEntranceRef = useRef(false);
  const isSimplified = motionProfile === "simplified";
  const enableScrollParallax = options.enableScrollParallax ?? true;
  const parallaxIntensity = options.parallaxIntensity ?? "standard";

  // Begin entrance right as preloader's curved curtain starts lifting (`exiting`),
  // or immediately when preloader was skipped/completed on returning visits.
  const canStartEntrance =
    isReducedMotion ||
    (transitionPhase !== "exiting" &&
      (isPreloaderComplete ||
        preloaderState === "exiting" ||
        (!isPreloaderActive && preloaderState !== "idle")));

  // 1. Coordinated entrance timeline + preloader handoff + bounded fail-safe
  useEffect(() => {
    const root = heroRef.current;
    if (!root) return;

    const targets: HeroEntranceTargets = {
      root,
      portrait: root.querySelector<HTMLElement>("[data-hero-portrait-entrance]"),
      locations: Array.from(root.querySelectorAll<HTMLElement>("[data-hero-location]")),
      arrows: Array.from(root.querySelectorAll<HTMLElement>("[data-hero-arrow]")),
      designationLines: Array.from(
        root.querySelectorAll<HTMLElement>("[data-hero-designation-line]")
      ),
      availabilities: Array.from(root.querySelectorAll<HTMLElement>("[data-hero-availability]")),
      marquee: root.querySelector<HTMLElement>("[data-hero-marquee-entrance]"),
      controls: Array.from(root.querySelectorAll<HTMLElement>("[data-hero-marquee-control]")),
    };

    if (isReducedMotion) {
      settleHeroImmediately(targets);
      hasPlayedEntranceRef.current = true;
      queueMicrotask(() => {
        setIsEntranceComplete(true);
      });
      return;
    }

    if (hasPlayedEntranceRef.current) {
      return;
    }

    // Hold hero elements at their clean entrance offsets strictly while preloader covers viewport
    if (!canStartEntrance) {
      prepareHeroInitialState(targets, isSimplified);
      return;
    }

    prepareHeroInitialState(targets, isSimplified);

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      hasPlayedEntranceRef.current = true;
      setIsEntranceComplete(true);
    };

    const tl = createHeroEntranceTimeline(targets, {
      isReducedMotion: false,
      isSimplified,
      onComplete: finish,
    });

    const failsafe = window.setTimeout(() => {
      if (!settled) {
        tl.progress(1);
        settleHeroImmediately(targets);
        finish();
      }
    }, HERO_MOTION_CONFIG.entrance.failSafeMs);

    return () => {
      window.clearTimeout(failsafe);
      tl.kill();
      // If React Strict Mode or a rapid route exit cleans up mid-entrance before `finish()`,
      // immediately restore visible resting state and allow Mount #2 to run cleanly.
      if (!settled) {
        settleHeroImmediately(targets);
      }
    };
  }, [heroRef, canStartEntrance, isReducedMotion, isSimplified]);

  // 2. Restrained layered scroll-out parallax (separate transform wrappers from entrance & pointer)
  useEffect(() => {
    const section = heroRef.current;
    if (!section || !enableScrollParallax || isReducedMotion || isSimplified) return;

    const portraitScrollLayer = section.querySelector<HTMLElement>("[data-hero-portrait-scroll]");
    const typographyScrollLayer = section.querySelector<HTMLElement>(
      "[data-hero-typography-scroll]"
    );
    const metaLayers = Array.from(section.querySelectorAll<HTMLElement>("[data-hero-meta-scroll]"));

    const mm = createHeroScrollParallax(
      {
        section,
        portraitScrollLayer,
        typographyScrollLayer,
        metaLayers,
      },
      {
        isReducedMotion,
        isSimplified,
        intensity: parallaxIntensity,
      }
    );

    return () => {
      mm?.revert();
    };
  }, [heroRef, enableScrollParallax, parallaxIntensity, isReducedMotion, isSimplified]);

  return {
    isEntranceComplete: isReducedMotion || isEntranceComplete,
    isReducedMotion,
    isSimplified,
  };
}
