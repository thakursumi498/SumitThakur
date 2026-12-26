"use client";

import { workConfig } from "@/config/work";
import { ensureGsapRegistered, gsap, SplitText } from "./gsap";

export interface WorkEntranceTargets {
  heading: HTMLElement;
  toolbar?: HTMLElement | null;
  archive?: HTMLElement | null;
}

export interface WorkEntranceOptions {
  simplified?: boolean;
  onComplete?: () => void;
}

/**
 * Coordinated Work page entrance timeline (Prompt 16 Section 8):
 * 1. Masked responsive GSAP 3.15 `SplitText` lines on the oversized `<h1>` (`aria: "none"`).
 * 2. Category filters & circular view switcher toolbar reveal cleanly beneath.
 * 3. Project archive fades/rises gently into active reading flow.
 *
 * Waits for fonts & page readiness before running; preserves full visibility across resizes
 * and fails open if animation initialization fails.
 */
export function createWorkEntranceTimeline(
  targets: WorkEntranceTargets,
  options: WorkEntranceOptions = {}
): () => void {
  ensureGsapRegistered();

  const simplified = options.simplified ?? false;
  const lineDuration = simplified ? 0.56 : workConfig.motion.entranceDuration;
  const lineStagger = simplified ? 0.05 : workConfig.motion.entranceLineStagger;
  const shiftY = simplified ? 14 : 22;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;
  let hasPlayed = false;

  const settleImmediately = (lines: Element[]) => {
    if (lines.length > 0) {
      gsap.set(lines, { yPercent: 0, clearProps: "transform" });
    }
    if (targets.toolbar) {
      gsap.set(targets.toolbar, { y: 0, opacity: 1, clearProps: "transform,opacity" });
    }
    if (targets.archive) {
      gsap.set(targets.archive, { y: 0, opacity: 1, clearProps: "transform,opacity" });
    }
  };

  splitInstance = SplitText.create(targets.heading, {
    type: "lines",
    mask: "lines",
    linesClass: "work-split-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.kill();
      activeTimeline = null;

      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== targets.heading) {
          maskEl.classList.add("work-line-mask");
        }
      });

      if (self.lines.length === 0) return;

      if (hasPlayed) {
        settleImmediately(self.lines);
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasPlayed = true;
          options.onComplete?.();
        },
      });

      tl.fromTo(
        self.lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: lineDuration,
          stagger: lineStagger,
          clearProps: "transform",
        },
        0
      );

      if (targets.toolbar) {
        tl.fromTo(
          targets.toolbar,
          { y: shiftY, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: simplified ? 0.45 : 0.62,
            clearProps: "transform,opacity",
          },
          0.16
        );
      }

      if (targets.archive) {
        tl.fromTo(
          targets.archive,
          { y: shiftY, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: simplified ? 0.48 : 0.68,
            clearProps: "transform,opacity",
          },
          0.24
        );
      }

      activeTimeline = tl;
      return tl;
    },
  });

  return () => {
    activeTimeline?.kill();
    activeTimeline = null;
    if (targets.toolbar) {
      gsap.killTweensOf(targets.toolbar);
      gsap.set(targets.toolbar, { clearProps: "transform,opacity" });
    }
    if (targets.archive) {
      gsap.killTweensOf(targets.archive);
      gsap.set(targets.archive, { clearProps: "transform,opacity" });
    }
    if (splitInstance) {
      splitInstance.kill();
      splitInstance.revert();
      splitInstance = null;
    }
  };
}
