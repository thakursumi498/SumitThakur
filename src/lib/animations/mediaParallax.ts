"use client";

import { projectMediaConfig } from "@/config/project-media";
import { ensureGsapRegistered, gsap, refreshScrollTrigger } from "./gsap";
import { computeParallaxBounds } from "./parallaxBounds";

export interface MediaParallaxOptions {
  /** Overflow-hidden measured frame */
  wrapper: HTMLElement;
  /** Absolutely positioned layer that translates (`y`) */
  layer: HTMLElement;
  /** Natural media aspect ratio (width / height) used to compute safe image overscan */
  naturalAspect?: number;
  /** Touch / simplified motion profile: caps travel to the mobile distance */
  simplified?: boolean;
  maxTravelPx?: number;
}

/**
 * Scoped, overscan-safe scroll-driven media parallax (Prompt 18 Sections 21–23).
 * One ScrollTrigger per media driven by the single global GSAP ticker / Lenis integration;
 * `invalidateOnRefresh` re-evaluates travel after resizes and image settles. Cleanup kills ONLY
 * this media's tween & trigger (never unrelated ScrollTriggers).
 */
export function createMediaParallax(options: MediaParallaxOptions): () => void {
  ensureGsapRegistered();
  const { wrapper, layer } = options;

  let distance = 0;

  const measure = () => {
    const bounds = computeParallaxBounds(wrapper.offsetWidth, wrapper.offsetHeight, {
      naturalAspect: options.naturalAspect,
      simplified: options.simplified,
      viewportWidth: window.innerWidth,
    });
    distance = Math.min(bounds.distance, options.maxTravelPx ?? Infinity);
    wrapper.style.setProperty("--parallax-d", `${distance}px`);
    wrapper.dataset.parallaxState = bounds.disabled ? "disabled" : "active";
  };

  measure();

  const tween = gsap.fromTo(
    layer,
    { y: () => -distance },
    {
      y: () => distance,
      ease: "none",
      scrollTrigger: {
        trigger: wrapper,
        start: "top bottom",
        end: "bottom top",
        scrub: projectMediaConfig.parallax.scrub,
        invalidateOnRefresh: true,
      },
    }
  );

  let lastWidth = wrapper.offsetWidth;
  let lastHeight = wrapper.offsetHeight;
  const observer = new ResizeObserver(() => {
    const nextWidth = wrapper.offsetWidth;
    const nextHeight = wrapper.offsetHeight;
    if (nextWidth === lastWidth && nextHeight === lastHeight) return;
    lastWidth = nextWidth;
    lastHeight = nextHeight;
    measure();
    refreshScrollTrigger();
  });
  observer.observe(wrapper);

  return () => {
    observer.disconnect();
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(layer, { clearProps: "transform" });
    wrapper.style.removeProperty("--parallax-d");
    delete wrapper.dataset.parallaxState;
  };
}
