"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import {
  createAboutIntroReveal,
  createAboutPortraitParallax,
  waitForFontsReady,
} from "@/lib/animations";

export interface UseAboutIntroAnimationOptions {
  sectionRef: RefObject<HTMLElement | null>;
  leadRef: RefObject<HTMLHeadingElement | null>;
  eyebrowRef: RefObject<HTMLParagraphElement | null>;
  paragraphsContainerRef: RefObject<HTMLDivElement | null>;
  detailsRef: RefObject<HTMLDivElement | null>;
  actionRef: RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  playImmediately?: boolean;
  replayKey?: number;
}

export function useAboutIntroAnimation({
  sectionRef,
  leadRef,
  eyebrowRef,
  paragraphsContainerRef,
  detailsRef,
  actionRef,
  disabled = false,
  playImmediately = false,
  replayKey = 0,
}: UseAboutIntroAnimationOptions): { isReducedMotion: boolean } {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: transitionPhase } = usePageTransition();

  const effectiveReduced = disabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const isReady = playImmediately || (!isPreloaderActive && transitionPhase === "idle");

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const leadEl = leadRef.current;
    if (!sectionEl || !leadEl || effectiveReduced || !isReady) {
      return;
    }

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !leadEl.isConnected) return;
      const paragraphNodes = paragraphsContainerRef.current
        ? Array.from(paragraphsContainerRef.current.querySelectorAll<HTMLElement>("p"))
        : [];
      try {
        cleanup = createAboutIntroReveal(
          {
            section: sectionEl,
            lead: leadEl,
            eyebrow: eyebrowRef.current,
            paragraphs: paragraphNodes,
            details: detailsRef.current,
            action: actionRef.current,
          },
          { simplified: isSimplified, playImmediately }
        );
      } catch {
        // Fail-open safeguard
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      cleanup = null;
    };
  }, [
    sectionRef,
    leadRef,
    eyebrowRef,
    paragraphsContainerRef,
    detailsRef,
    actionRef,
    effectiveReduced,
    isSimplified,
    isReady,
    playImmediately,
    replayKey,
  ]);

  return { isReducedMotion: effectiveReduced };
}

export interface UseAboutPortraitParallaxOptions {
  wrapperRef: RefObject<HTMLDivElement | null>;
  layerRef: RefObject<HTMLDivElement | null>;
  naturalAspect?: number;
  enabled?: boolean;
}

export function useAboutPortraitAnimation({
  wrapperRef,
  layerRef,
  naturalAspect,
  enabled = true,
}: UseAboutPortraitParallaxOptions): { isReducedMotion: boolean; canPointerTilt: boolean } {
  const { motionProfile, isReducedMotion, capabilities } = useAnimationContext();
  const effectiveReduced = !enabled || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";

  useEffect(() => {
    const wrapper = wrapperRef.current;
    const layer = layerRef.current;
    if (!wrapper || !layer || effectiveReduced) {
      return;
    }

    return createAboutPortraitParallax({
      wrapper,
      layer,
      naturalAspect,
      simplified: isSimplified,
    });
  }, [wrapperRef, layerRef, naturalAspect, effectiveReduced, isSimplified]);

  const canPointerTilt =
    !effectiveReduced && !isSimplified && capabilities.hasFinePointer && capabilities.canHover;

  return {
    isReducedMotion: effectiveReduced,
    canPointerTilt,
  };
}
