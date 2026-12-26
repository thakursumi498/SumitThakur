"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import {
  createAboutGlobeScrollParallax,
  createAboutHeroEntrance,
  waitForFontsReady,
} from "@/lib/animations";

export interface UseAboutHeroAnimationOptions {
  heroRef: RefObject<HTMLElement | null>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  eyebrowRef: RefObject<HTMLParagraphElement | null>;
  dividerRef: RefObject<HTMLDivElement | null>;
  globeEntranceRef: RefObject<HTMLDivElement | null>;
  globeParallaxRef: RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  disableScrollParallax?: boolean;
  replayKey?: number;
}

/**
 * Coordinates AboutHero entrance + subtle globe scroll parallax (Prompt 21 Sections 39–42).
 * Waits for preloader dismissal, curved page transition exit, and DM Sans font readiness.
 */
export function useAboutHeroAnimation({
  heroRef,
  headingRef,
  eyebrowRef,
  dividerRef,
  globeEntranceRef,
  globeParallaxRef,
  disabled = false,
  disableScrollParallax = false,
  replayKey = 0,
}: UseAboutHeroAnimationOptions): { isReducedMotion: boolean } {
  const { motionProfile, isReducedMotion, capabilities } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: transitionPhase } = usePageTransition();

  const effectiveReduced = disabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const isReady = !isPreloaderActive && transitionPhase === "idle";

  // 1. Coordinated editorial entrance timeline
  useEffect(() => {
    const headingEl = headingRef.current;
    if (!headingEl || effectiveReduced || !isReady) {
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !headingEl.isConnected) return;
      try {
        cleanup = createAboutHeroEntrance(
          {
            heading: headingEl,
            eyebrow: eyebrowRef.current,
            divider: dividerRef.current,
            globeEntrance: globeEntranceRef.current,
          },
          { simplified: isSimplified }
        );
      } catch {
        // Fail-open: keep SSR hero fully readable
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      cleanup = null;
    };
  }, [
    headingRef,
    eyebrowRef,
    dividerRef,
    globeEntranceRef,
    effectiveReduced,
    isSimplified,
    isReady,
    replayKey,
  ]);

  // 2. Subtle desktop-only globe scroll movement on isolated GlobeParallax wrapper
  useEffect(() => {
    const heroEl = heroRef.current;
    const parallaxEl = globeParallaxRef.current;
    if (
      !heroEl ||
      !parallaxEl ||
      effectiveReduced ||
      disableScrollParallax ||
      isSimplified ||
      !capabilities.hasFinePointer
    ) {
      return;
    }

    return createAboutGlobeScrollParallax(heroEl, parallaxEl);
  }, [
    heroRef,
    globeParallaxRef,
    effectiveReduced,
    disableScrollParallax,
    isSimplified,
    capabilities.hasFinePointer,
  ]);

  return { isReducedMotion: effectiveReduced };
}
