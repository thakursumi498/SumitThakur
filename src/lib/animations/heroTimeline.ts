"use client";

import type { HeroParallaxIntensity } from "@/config/homepage";
import { ensureGsapRegistered, gsap, refreshScrollTrigger } from "./gsap";
import { HERO_MOTION_CONFIG } from "./hero";

export interface HeroEntranceTargets {
  root: HTMLElement;
  portrait: HTMLElement | null;
  locations: HTMLElement[];
  arrows: HTMLElement[];
  designationLines: HTMLElement[];
  availabilities: HTMLElement[];
  marquee: HTMLElement | null;
  controls: HTMLElement[];
}

export interface HeroEntranceOptions {
  isReducedMotion: boolean;
  isSimplified: boolean;
  onComplete?: () => void;
}

export interface HeroScrollParallaxTargets {
  section: HTMLElement;
  portraitScrollLayer: HTMLElement | null;
  typographyScrollLayer: HTMLElement | null;
  metaLayers: HTMLElement[];
}

export interface HeroScrollParallaxOptions {
  isReducedMotion: boolean;
  isSimplified: boolean;
  intensity?: HeroParallaxIntensity;
}

/**
 * Positions hero elements into their clean pre-entrance state while the preloader
 * covers the viewport, without hiding server-rendered content via CSS.
 */
export function prepareHeroInitialState(targets: HeroEntranceTargets, isSimplified: boolean): void {
  ensureGsapRegistered();

  const { portrait, locations, arrows, designationLines, availabilities, marquee, controls } =
    targets;
  const cfg = HERO_MOTION_CONFIG.entrance;

  if (portrait) {
    gsap.set(portrait, {
      y: isSimplified ? cfg.portraitOffsetY * 0.5 : cfg.portraitOffsetY,
      scale: isSimplified ? 1.02 : cfg.portraitInitialScale,
      opacity: 0.01,
    });
  }

  if (locations.length) {
    gsap.set(locations, {
      x: isSimplified ? 0 : -36,
      y: isSimplified ? 14 : 0,
      opacity: 0,
    });
  }

  if (arrows.length) {
    gsap.set(arrows, {
      x: -10,
      y: -10,
      opacity: 0,
    });
  }

  if (designationLines.length) {
    gsap.set(designationLines, {
      yPercent: 105,
      opacity: 0,
    });
  }

  if (availabilities.length) {
    gsap.set(availabilities, {
      y: 12,
      opacity: 0,
    });
  }

  if (marquee) {
    gsap.set(marquee, {
      y: isSimplified ? cfg.marqueeOffsetY * 0.55 : cfg.marqueeOffsetY,
      opacity: 0,
    });
  }

  if (controls.length) {
    gsap.set(controls, {
      opacity: 0,
      scale: 0.88,
    });
  }
}

/**
 * Immediately clears all hero entrance inline styles (reduced-motion or fail-safe recovery).
 */
export function settleHeroImmediately(targets: HeroEntranceTargets): void {
  ensureGsapRegistered();

  const allNodes: HTMLElement[] = [
    targets.portrait,
    ...targets.locations,
    ...targets.arrows,
    ...targets.designationLines,
    ...targets.availabilities,
    targets.marquee,
    ...targets.controls,
  ].filter((node): node is HTMLElement => Boolean(node));

  if (allNodes.length) {
    gsap.set(allNodes, {
      opacity: 1,
      x: 0,
      y: 0,
      yPercent: 0,
      scale: 1,
      clearProps: "transform,opacity",
    });
  }
}

/**
 * Single coordinated GSAP entrance timeline for the fullscreen homepage hero.
 * Overlaps portrait reveal, editorial designation mask, location hanger, and
 * oversized marquee entrance into a cohesive ~1.2s cinematic composition.
 */
export function createHeroEntranceTimeline(
  targets: HeroEntranceTargets,
  options: HeroEntranceOptions
): gsap.core.Timeline {
  ensureGsapRegistered();

  const { portrait, locations, arrows, designationLines, availabilities, marquee, controls } =
    targets;
  const { isReducedMotion, isSimplified, onComplete } = options;
  const cfg = HERO_MOTION_CONFIG.entrance;

  const tl = gsap.timeline({
    onComplete: () => {
      settleHeroImmediately(targets);
      onComplete?.();
    },
  });

  if (isReducedMotion) {
    settleHeroImmediately(targets);
    onComplete?.();
    return tl;
  }

  const timeScale = isSimplified ? 0.8 : 1;

  // Stage 02: Portrait settles upward with controlled editorial scale
  if (portrait) {
    tl.to(
      portrait,
      {
        y: 0,
        scale: 1,
        opacity: 1,
        duration: cfg.portraitDurationSec * timeScale,
        ease: "power4.out",
      },
      0
    );
  }

  // Stage 04a: Diagonal editorial arrow cue
  if (arrows.length) {
    tl.to(
      arrows,
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: cfg.arrowDurationSec * timeScale,
        ease: "power3.out",
      },
      0.16 * timeScale
    );
  }

  // Stage 04b: Masked line reveal for Professional Designation
  if (designationLines.length) {
    tl.to(
      designationLines,
      {
        yPercent: 0,
        opacity: 1,
        duration: cfg.designationDurationSec * timeScale,
        stagger: cfg.designationStaggerSec,
        ease: "expo.out",
      },
      0.18 * timeScale
    );
  }

  if (availabilities.length) {
    tl.to(
      availabilities,
      {
        y: 0,
        opacity: 1,
        duration: 0.55 * timeScale,
        ease: "power3.out",
      },
      0.34 * timeScale
    );
  }

  // Stage 05: Left Location hanger glides from viewport edge
  if (locations.length) {
    tl.to(
      locations,
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: cfg.locationDurationSec * timeScale,
        ease: "power4.out",
      },
      0.2 * timeScale
    );
  }

  // Stage 06: Oversized name marquee glides smoothly into foreground
  if (marquee) {
    tl.to(
      marquee,
      {
        y: 0,
        opacity: 1,
        duration: cfg.marqueeDurationSec * timeScale,
        ease: "expo.out",
      },
      0.24 * timeScale
    );
  }

  if (controls.length) {
    tl.to(
      controls,
      {
        opacity: 1,
        scale: 1,
        duration: 0.45 * timeScale,
        ease: "power2.out",
      },
      0.48 * timeScale
    );
  }

  return tl;
}

/**
 * Restrained Lenis + ScrollTrigger layered scroll-out parallax for the homepage hero (Prompt 12).
 * Moves portrait subtly upward (-7.5% standard), gently lifts designation/location meta,
 * and subtly offsets the typography layer — zero pinning, zero snapping, clean revert on unmount.
 */
export function createHeroScrollParallax(
  targets: HeroScrollParallaxTargets,
  options: HeroScrollParallaxOptions
): gsap.MatchMedia | null {
  const intensity = options.intensity ?? "standard";
  if (options.isReducedMotion || options.isSimplified || intensity === "none") {
    return null;
  }

  ensureGsapRegistered();

  const { section, portraitScrollLayer, typographyScrollLayer, metaLayers } = targets;
  const cfg = HERO_MOTION_CONFIG.scrollParallax;
  const desktopPortraitY = cfg.desktopPortraitYPercentByIntensity[intensity];
  const tabletPortraitY = cfg.tabletPortraitYPercentByIntensity[intensity];
  const mm = gsap.matchMedia();

  mm.add("(min-width: 64rem)", () => {
    if (portraitScrollLayer && desktopPortraitY !== 0) {
      gsap.fromTo(
        portraitScrollLayer,
        { yPercent: 0 },
        {
          yPercent: desktopPortraitY,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }

    if (typographyScrollLayer) {
      gsap.fromTo(
        typographyScrollLayer,
        { y: 0 },
        {
          y: cfg.desktopMarqueeOffsetY,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }

    if (metaLayers.length) {
      gsap.fromTo(
        metaLayers,
        { y: 0 },
        {
          y: cfg.desktopMetaOffsetY,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  });

  mm.add("(min-width: 48rem) and (max-width: 63.99rem)", () => {
    if (portraitScrollLayer && tabletPortraitY !== 0) {
      gsap.fromTo(
        portraitScrollLayer,
        { yPercent: 0 },
        {
          yPercent: tabletPortraitY,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );
    }
  });

  refreshScrollTrigger();
  return mm;
}
