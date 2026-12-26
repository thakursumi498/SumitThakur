"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { createBiographyChapterReveal, waitForFontsReady } from "@/lib/animations";

export interface UseBiographyAnimationOptions {
  sectionRef: RefObject<HTMLElement | null>;
  headingRef: RefObject<HTMLHeadingElement | null>;
  metaRef: RefObject<HTMLDivElement | null>;
  bodyRef: RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  playImmediately?: boolean;
}

export function useBiographyAnimation({
  sectionRef,
  headingRef,
  metaRef,
  bodyRef,
  disabled = false,
  playImmediately = false,
}: UseBiographyAnimationOptions): { isReducedMotion: boolean } {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: transitionPhase } = usePageTransition();

  const effectiveReduced = disabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const isReady = playImmediately || (!isPreloaderActive && transitionPhase === "idle");

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    if (!section || !heading || effectiveReduced || !isReady) {
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !heading.isConnected) return;
      try {
        cleanup = createBiographyChapterReveal(
          {
            section,
            heading,
            meta: metaRef.current,
            body: bodyRef.current,
          },
          { simplified: isSimplified, playImmediately }
        );
      } catch {
        // Fail-open safeguard: SSR prose stays 100% readable
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      cleanup = null;
    };
  }, [
    sectionRef,
    headingRef,
    metaRef,
    bodyRef,
    effectiveReduced,
    isSimplified,
    isReady,
    playImmediately,
  ]);

  return { isReducedMotion: effectiveReduced };
}
