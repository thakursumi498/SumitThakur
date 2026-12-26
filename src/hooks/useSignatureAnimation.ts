"use client";

import { useEffect, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { createSignatureAnimation, type SignatureRevealMode } from "@/lib/animations";

export interface UseSignatureAnimationOptions {
  rootRef: RefObject<HTMLElement | null>;
  mode: SignatureRevealMode;
  duration?: number;
  enabled?: boolean;
  playImmediately?: boolean;
  replayKey?: number;
}

/**
 * Manages one-shot GSAP signature stroke draw or masked wordmark reveal (Prompt 21 Section 33).
 * Settles immediately to visible final state under `prefers-reduced-motion`.
 */
export function useSignatureAnimation({
  rootRef,
  mode,
  duration,
  enabled = true,
  playImmediately = false,
  replayKey = 0,
}: UseSignatureAnimationOptions): { isReducedMotion: boolean } {
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: transitionPhase } = usePageTransition();

  const effectiveReduced = !enabled || isReducedMotion || motionProfile === "reduced";
  const isReady = playImmediately || (!isPreloaderActive && transitionPhase === "idle");

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    if (effectiveReduced) {
      root.dataset.signatureState = "drawn";
      return;
    }

    if (!isReady) {
      return;
    }

    return createSignatureAnimation(root, {
      mode,
      duration,
      playImmediately,
    });
  }, [rootRef, mode, duration, effectiveReduced, isReady, playImmediately, replayKey]);

  return { isReducedMotion: effectiveReduced };
}
