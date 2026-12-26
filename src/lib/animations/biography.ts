"use client";

import { biographyConfig } from "@/config/biography";
import { ensureGsapRegistered, gsap, ScrollTrigger, SplitText } from "./gsap";

export interface BiographyChapterRevealTargets {
  section: HTMLElement;
  heading: HTMLElement;
  meta?: HTMLElement | null;
  body?: HTMLElement | null;
}

export interface BiographyChapterRevealOptions {
  simplified?: boolean;
  playImmediately?: boolean;
}

/**
 * Restrained one-shot GSAP chapter reveal (Prompt 22 Sections 35–36):
 * - Masked responsive SplitText lines on chapter `<h3>` (`aria: "none"`).
 * - Gentle vertical emergence on prose group without word-by-word gimmicks.
 * - Immediately settles when already in viewport, jumped via `#anchor`, or focused via keyboard.
 */
export function createBiographyChapterReveal(
  targets: BiographyChapterRevealTargets,
  options: BiographyChapterRevealOptions = {}
): () => void {
  ensureGsapRegistered();

  const anim = biographyConfig.animation;
  const simplified = Boolean(options.simplified);
  const k = simplified ? 0.65 : 1;
  const offsetPx = simplified ? Math.round(anim.paragraphOffsetPx * 0.65) : anim.paragraphOffsetPx;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;
  let hasRevealed = false;

  const secondaryNodes = [targets.meta, targets.body].filter((node): node is HTMLElement =>
    Boolean(node)
  );

  const settleImmediately = (lines: Element[]) => {
    if (lines.length > 0) {
      gsap.set(lines, { yPercent: 0, clearProps: "transform" });
    }
    secondaryNodes.forEach((node) => {
      gsap.set(node, { y: 0, opacity: 1, clearProps: "transform,opacity" });
    });
  };

  const handleFocusIn = () => {
    if (!hasRevealed && activeTimeline) {
      activeTimeline.scrollTrigger?.kill();
      activeTimeline.play();
    }
  };

  targets.section.addEventListener("focusin", handleFocusIn, { passive: true });

  splitInstance = SplitText.create(targets.heading, {
    type: "lines",
    mask: "lines",
    linesClass: "bio-split-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.scrollTrigger?.kill();
      activeTimeline?.kill();
      activeTimeline = null;

      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== targets.heading) {
          maskEl.classList.add("bio-line-mask");
        }
      });

      if (self.lines.length === 0) return;

      if (hasRevealed) {
        settleImmediately(self.lines);
        return;
      }

      const rect = targets.section.getBoundingClientRect();
      const alreadyInView =
        typeof window !== "undefined" && rect.top < window.innerHeight * 0.88 && rect.bottom > 0;
      const shouldRunNow = Boolean(options.playImmediately) || alreadyInView;

      const tl = gsap.timeline({
        paused: false,
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasRevealed = true;
        },
        scrollTrigger: !shouldRunNow
          ? {
              trigger: targets.section,
              start: "top 82%",
              once: true,
              fastScrollEnd: true,
            }
          : undefined,
      });

      if (targets.meta) {
        tl.fromTo(
          targets.meta,
          { y: 10, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45 * k, clearProps: "transform,opacity" },
          0
        );
      }

      tl.fromTo(
        self.lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: anim.headingDuration * k,
          stagger: anim.headingStagger,
          clearProps: "transform",
        },
        0.04
      );

      if (targets.body) {
        tl.fromTo(
          targets.body,
          { y: offsetPx, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: anim.paragraphDuration * k,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0.18
        );
      }

      activeTimeline = tl;
      return tl;
    },
  });

  return () => {
    targets.section.removeEventListener("focusin", handleFocusIn);
    activeTimeline?.scrollTrigger?.kill();
    activeTimeline?.kill();
    activeTimeline = null;
    secondaryNodes.forEach((node) => {
      gsap.killTweensOf(node);
      gsap.set(node, { clearProps: "transform,opacity" });
    });
    if (splitInstance) {
      splitInstance.kill();
      splitInstance.revert();
      splitInstance = null;
    }
  };
}

/**
 * Drives the thin 1.5px vertical reading progress indicator across ONLY the biography
 * chapters container via GPU-composited `scaleY` — zero per-frame React state updates
 * (Prompt 22 Section 25).
 */
export function createBiographyProgressTracker(
  sectionElement: HTMLElement,
  fillElement: HTMLElement
): () => void {
  ensureGsapRegistered();

  const trigger = ScrollTrigger.create({
    trigger: sectionElement,
    start: "top 28%",
    end: "bottom 75%",
    scrub: true,
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      gsap.set(fillElement, { scaleY: self.progress, force3D: true });
    },
  });

  gsap.set(fillElement, { scaleY: trigger.progress, force3D: true });

  return () => {
    trigger.kill();
    gsap.set(fillElement, { clearProps: "transform" });
  };
}
