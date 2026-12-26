"use client";

import { aboutConfig } from "@/config/about";
import { ensureGsapRegistered, gsap, SplitText } from "./gsap";

export interface AboutHeroEntranceTargets {
  heading: HTMLElement;
  eyebrow?: HTMLElement | null;
  divider?: HTMLElement | null;
  globeEntrance?: HTMLElement | null;
}

export interface AboutHeroEntranceOptions {
  simplified?: boolean;
  onComplete?: () => void;
}

/**
 * Coordinates the About page editorial hero entrance inside ONE GSAP timeline
 * (Prompt 21 Sections 39–40):
 * 1. Optional eyebrow fades upward cleanly.
 * 2. Oversized `<h1>` reveals through masked responsive GSAP `SplitText` lines (`aria: "none"`).
 * 3. Full-width hairline divider scales left-to-right (`scaleX: 0 -> 1`).
 * 4. Sculptural Electric Blue globe badge settles into place (`scale: 0.85 -> 1`, `opacity: 0 -> 1`).
 *
 * Cleans up every tween + SplitText instance on unmount or live motion preference change.
 */
export function createAboutHeroEntrance(
  targets: AboutHeroEntranceTargets,
  options: AboutHeroEntranceOptions = {}
): () => void {
  ensureGsapRegistered();

  const anim = aboutConfig.animation;
  const k = options.simplified ? 0.65 : 1;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;
  let hasPlayed = false;

  const secondaryNodes = [targets.eyebrow, targets.divider, targets.globeEntrance].filter(
    (node): node is HTMLElement => Boolean(node)
  );

  const settleAll = (lines: Element[]) => {
    if (lines.length > 0) {
      gsap.set(lines, { yPercent: 0, clearProps: "transform" });
    }
    secondaryNodes.forEach((node) => {
      gsap.set(node, {
        y: 0,
        scale: 1,
        scaleX: 1,
        opacity: 1,
        clearProps: "transform,opacity",
      });
    });
  };

  splitInstance = SplitText.create(targets.heading, {
    type: "lines",
    mask: "lines",
    linesClass: "about-split-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.kill();
      activeTimeline = null;

      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== targets.heading) {
          maskEl.classList.add("about-line-mask");
        }
      });

      if (self.lines.length === 0) return;

      if (hasPlayed) {
        settleAll(self.lines);
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasPlayed = true;
          options.onComplete?.();
        },
      });

      if (targets.eyebrow) {
        tl.fromTo(
          targets.eyebrow,
          { y: 10, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: anim.eyebrowDuration * k,
            clearProps: "transform,opacity",
          },
          0
        );
      }

      tl.fromTo(
        self.lines,
        { yPercent: 108 },
        {
          yPercent: 0,
          duration: anim.headlineDuration * k,
          stagger: anim.headlineStagger,
          clearProps: "transform",
        },
        targets.eyebrow ? 0.06 : 0
      );

      if (targets.divider) {
        tl.fromTo(
          targets.divider,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: anim.dividerDuration * k,
            ease: "power3.inOut",
            clearProps: "transform",
          },
          0.22
        );
      }

      if (targets.globeEntrance) {
        tl.fromTo(
          targets.globeEntrance,
          { scale: 0.85, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: anim.globeDuration * k,
            ease: "power3.out",
            clearProps: "transform,opacity",
          },
          0.38
        );
      }

      activeTimeline = tl;
      return tl;
    },
  });

  return () => {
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

export interface AboutGlobeScrollOptions {
  /** Vertical drift in pixels across hero scroll (recommended: 15–35px) */
  distancePx?: number;
  disabled?: boolean;
}

/**
 * Isolated subtle ScrollTrigger vertical parallax for the About globe badge
 * (owns ONLY `y` on the dedicated `GlobeParallax` wrapper — never touches entrance `scale`).
 */
export function createAboutGlobeScrollParallax(
  triggerElement: HTMLElement,
  parallaxElement: HTMLElement,
  options: AboutGlobeScrollOptions = {}
): () => void {
  if (options.disabled || typeof window === "undefined") {
    return () => {};
  }

  ensureGsapRegistered();

  const distance = options.distancePx ?? aboutConfig.globe.scrollParallaxPx;
  const half = Math.round(distance / 2);

  const tween = gsap.fromTo(
    parallaxElement,
    { y: half },
    {
      y: -half,
      ease: "none",
      force3D: true,
      scrollTrigger: {
        trigger: triggerElement,
        start: "top bottom",
        end: "bottom top",
        scrub: 0.85,
        invalidateOnRefresh: true,
      },
    }
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(parallaxElement, { clearProps: "transform" });
  };
}
