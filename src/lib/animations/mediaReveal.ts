"use client";

import { projectMediaConfig } from "@/config/project-media";
import { ensureGsapRegistered, gsap, ScrollTrigger } from "./gsap";

export type MediaRevealMode = "scale" | "clip" | "clip-horizontal";

export interface MediaRevealOptions {
  mode: MediaRevealMode;
  /** `immediate` plays on mount (above-the-fold cover); `scroll` plays once on viewport entry */
  trigger: "immediate" | "scroll";
  simplified?: boolean;
  onDone?: () => void;
}

/**
 * Restrained cinematic media reveal (Prompt 18 Section 12 + Phase 8.2 Section 18).
 * - `scale`: LCP-safe — the image stays fully visible while an overflow-hidden frame normalizes
 *   scale `1.06 -> 1` (never delays the actual LCP image behind a decorative mask).
 * - `clip`: below-the-fold media reveals via a vertical top-down `clip-path` inset + scale normalization.
 * - `clip-horizontal`: below-the-fold supporting media reveals via a horizontal left-to-right
 *   `clip-path` mask + subtle scale normalization for asymmetric case study spreads.
 * Reveal transforms live ONLY on `root` (clip-path) and `inner` (scale) so parallax (`y`) and hover
 * (`img` scale) never collide.
 */
export function createMediaReveal(
  root: HTMLElement,
  inner: HTMLElement,
  options: MediaRevealOptions
): () => void {
  ensureGsapRegistered();

  const isScale = options.mode === "scale";
  const isHorizontalClip = options.mode === "clip-horizontal";
  const baseDuration = isScale
    ? projectMediaConfig.projectCover.revealDuration
    : projectMediaConfig.mediaReveal.duration;
  const duration = options.simplified ? Math.min(baseDuration, 0.7) : baseDuration;
  const initialScale = isScale
    ? projectMediaConfig.projectCover.initialScale
    : projectMediaConfig.mediaReveal.initialScale;
  const ease = isScale
    ? projectMediaConfig.projectCover.revealEase
    : projectMediaConfig.mediaReveal.ease;

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    root.dataset.revealState = "done";
    options.onDone?.();
  };

  root.dataset.revealState = "running";

  const waitForScroll = options.trigger === "scroll";
  const tl = gsap.timeline({
    defaults: { ease, duration },
    paused: waitForScroll,
  });

  tl.fromTo(inner, { scale: initialScale }, { scale: 1, clearProps: "transform" }, 0);

  if (!isScale) {
    const startClip = isHorizontalClip
      ? `inset(0% ${projectMediaConfig.mediaReveal.clipInsetTopPercent}% 0% 0%)`
      : `inset(${projectMediaConfig.mediaReveal.clipInsetTopPercent}% 0% 0% 0%)`;
    tl.fromTo(
      root,
      { clipPath: startClip },
      { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" },
      0
    );
  }

  const trigger = waitForScroll
    ? ScrollTrigger.create({
        trigger: root,
        start: projectMediaConfig.mediaReveal.start,
        onEnter: () => tl.play(),
        onEnterBack: () => tl.play(),
      })
    : undefined;
  // Removing a once-trigger during refresh can invalidate its siblings on a deep link.
  tl.eventCallback("onComplete", () => {
    trigger?.kill(false);
    finish();
  });

  return () => {
    trigger?.kill(false);
    tl.kill();
    gsap.set([root, inner], { clearProps: "transform,clipPath" });
    finish();
  };
}
