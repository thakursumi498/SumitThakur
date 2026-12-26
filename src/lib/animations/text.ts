"use client";

import { MOTION_TOKENS } from "./config";
import { ensureGsapRegistered, gsap, SplitText } from "./gsap";
import type { SplitTextMode } from "./types";

export interface SplitTextRevealOptions {
  splitBy?: SplitTextMode;
  masked?: boolean;
  trigger?: "scroll" | "mount";
  start?: string;
  duration?: number;
  delay?: number;
  stagger?: number;
  ease?: string;
  once?: boolean;
}

/**
 * Creates a GSAP 3.15 SplitText reveal with native overflow-clip masking,
 * responsive autoSplit, and WAI-ARIA valid DOM semantics.
 *
 * Key safeguards:
 * - Uses `aria: "none"` so SplitText never injects prohibited `aria-label`
 *   attributes onto generic `<div>` or `<p>` containers while preserving single-node text reading.
 * - Masked reveals animate pure `yPercent` inside clipped line/word masks (avoiding
 *   non-zero translucent `opacity: 0.01` that trips contrast audits before reveal).
 * - Preserves completed reveal state across responsive `autoSplit` resizes and profile switches
 *   so already-visible text never flashes hidden or stays stuck invisible.
 */
export function createSplitTextReveal(
  element: HTMLElement,
  options: SplitTextRevealOptions = {}
): () => void {
  ensureGsapRegistered();

  const {
    splitBy = "lines",
    masked = true,
    trigger = "scroll",
    start = MOTION_TOKENS.scrollTrigger.defaultStart,
    duration = MOTION_TOKENS.durations.reveal,
    delay = 0,
    stagger = splitBy === "chars"
      ? MOTION_TOKENS.staggers.characters
      : splitBy === "words"
        ? MOTION_TOKENS.staggers.words
        : MOTION_TOKENS.staggers.textReveal,
    ease = MOTION_TOKENS.easings.entrance,
    once = MOTION_TOKENS.scrollTrigger.once,
  } = options;

  let activeTween: gsap.core.Tween | null = null;
  let splitInstance: SplitText | null = null;
  let hasRevealed = false;

  const getTargets = (self: SplitText): Element[] => {
    if (splitBy === "chars") return self.chars;
    if (splitBy === "words") return self.words;
    return self.lines;
  };

  splitInstance = SplitText.create(element, {
    type: splitBy === "lines" ? "lines" : splitBy === "words" ? "lines,words" : "lines,words,chars",
    mask: masked ? splitBy : undefined,
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTween?.scrollTrigger?.kill();
      activeTween?.kill();
      activeTween = null;

      const targets = getTargets(self);
      if (targets.length === 0) {
        return;
      }

      const releaseMasksIfDone = () => {
        if (once && self.masks?.length) {
          gsap.set(self.masks, { overflow: "visible" });
        }
      };

      // If text already revealed once before a responsive resize, keep it immediately settled
      if (hasRevealed && once) {
        gsap.set(targets, { yPercent: 0, y: 0, opacity: 1, clearProps: "transform,opacity" });
        releaseMasksIfDone();
        return;
      }

      const rect = element.getBoundingClientRect();
      // If deep-hash navigation already scrolled past this heading or element is currently hidden,
      // settle immediately rather than creating a ScrollTrigger mid-SplitText.
      if (
        typeof window !== "undefined" &&
        (rect.bottom <= 0 || (rect.width === 0 && rect.height === 0))
      ) {
        gsap.set(targets, { yPercent: 0, y: 0, opacity: 1, clearProps: "transform,opacity" });
        releaseMasksIfDone();
        hasRevealed = true;
        return;
      }

      const isAlreadyInViewport =
        typeof window !== "undefined" && rect.top < window.innerHeight * 0.92 && rect.bottom > 0;

      const shouldPlayImmediately = trigger === "mount" || isAlreadyInViewport;

      if (!element.isConnected || targets.length === 0) {
        return;
      }

      const fromVars: gsap.TweenVars = masked ? { yPercent: 112 } : { y: 24, opacity: 0 };

      const toVars: gsap.TweenVars = {
        yPercent: 0,
        y: 0,
        opacity: 1,
        duration,
        delay,
        stagger,
        ease,
        clearProps: "transform,opacity",
        onComplete: () => {
          hasRevealed = true;
          releaseMasksIfDone();
        },
        ...(!shouldPlayImmediately
          ? {
              scrollTrigger: {
                trigger: element,
                start,
                // Use toggleActions rather than `once: true` so GSAP never synchronously
                // self-kills the ScrollTrigger mid-SplitText on deep-hash jumps.
                toggleActions: once ? "play none none none" : "play none none reverse",
              },
            }
          : {}),
      };

      try {
        activeTween = gsap.fromTo(targets, fromVars, toVars);
        return activeTween;
      } catch {
        // Fail-open if GSAP 3.15 ScrollTrigger encounters a mid-refresh race during deep-hash jump
        gsap.set(targets, { yPercent: 0, y: 0, opacity: 1, clearProps: "transform,opacity" });
        releaseMasksIfDone();
        hasRevealed = true;
        return;
      }
    },
  });

  return () => {
    activeTween?.scrollTrigger?.kill();
    activeTween?.kill();
    activeTween = null;
    if (splitInstance) {
      splitInstance.kill();
      splitInstance.revert();
      splitInstance = null;
    }
  };
}
