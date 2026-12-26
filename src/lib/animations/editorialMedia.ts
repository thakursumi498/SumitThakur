"use client";

import { biographyConfig } from "@/config/biography";
import { ensureGsapRegistered, gsap, refreshScrollTrigger } from "./gsap";
import { computeParallaxBounds } from "./parallaxBounds";

export interface EditorialImageParallaxOptions {
  wrapper: HTMLElement;
  layer: HTMLElement;
  naturalAspect?: number;
  simplified?: boolean;
}

/**
 * Overscan-clamped scroll parallax for long-form editorial biography photography
 * (Prompt 22 Section 34). Caps travel across desktop (<= 44px), tablet (<= 22px),
 * and mobile (0px), automatically disabling parallax when image overscan is insufficient.
 */
export function createEditorialImageParallax(options: EditorialImageParallaxOptions): () => void {
  ensureGsapRegistered();
  const { wrapper, layer } = options;
  const anim = biographyConfig.animation;

  let distance = 0;

  const resolveCap = (viewportWidth: number): number => {
    if (options.simplified || viewportWidth < 768) {
      return anim.imageParallaxMobilePx;
    }
    if (viewportWidth < 1024) {
      return anim.imageParallaxTabletPx;
    }
    return anim.imageParallaxDesktopPx;
  };

  const measure = () => {
    const cap = resolveCap(window.innerWidth);
    if (cap <= 0) {
      distance = 0;
      wrapper.style.setProperty("--parallax-d", "0px");
      wrapper.dataset.parallaxState = "disabled";
      return;
    }

    const bounds = computeParallaxBounds(wrapper.offsetWidth, wrapper.offsetHeight, {
      naturalAspect: options.naturalAspect,
      simplified: options.simplified,
      viewportWidth: window.innerWidth,
    });
    distance = Math.min(bounds.distance, cap);
    wrapper.style.setProperty("--parallax-d", `${distance}px`);
    wrapper.dataset.parallaxState = distance > 0 && !bounds.disabled ? "active" : "disabled";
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
        scrub: anim.imageParallaxScrub,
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
