"use client";

import { aboutConfig } from "@/config/about";
import { ensureGsapRegistered, gsap, refreshScrollTrigger, SplitText } from "./gsap";
import { computeParallaxBounds } from "./parallaxBounds";

export interface AboutIntroRevealTargets {
  section: HTMLElement;
  lead: HTMLElement;
  eyebrow?: HTMLElement | null;
  paragraphs?: readonly HTMLElement[];
  details?: HTMLElement | null;
  action?: HTMLElement | null;
}

export interface AboutIntroRevealOptions {
  simplified?: boolean;
  playImmediately?: boolean;
  onComplete?: () => void;
}

/**
 * Scroll-triggered editorial introduction reveal (Prompt 21 Section 30):
 * - Masked responsive GSAP `SplitText` line reveal on the lead personal statement.
 * - Restrained vertical + opacity emergence on supporting body copy & verified details.
 * - Plays once per route mount, fails open immediately if already in viewport or focused.
 */
export function createAboutIntroReveal(
  targets: AboutIntroRevealTargets,
  options: AboutIntroRevealOptions = {}
): () => void {
  ensureGsapRegistered();

  const anim = aboutConfig.animation;
  const simplified = Boolean(options.simplified);
  const k = simplified ? 0.68 : 1;
  const offsetY = simplified ? Math.round(anim.introBodyOffsetPx * 0.65) : anim.introBodyOffsetPx;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;
  let hasRevealed = false;

  const secondaryNodes = [
    targets.eyebrow,
    ...(targets.paragraphs ?? []),
    targets.details,
    targets.action,
  ].filter((node): node is HTMLElement => Boolean(node));

  const handleFocusIn = () => {
    if (!hasRevealed && activeTimeline) {
      activeTimeline.scrollTrigger?.kill();
      activeTimeline.play();
    }
  };

  targets.section.addEventListener("focusin", handleFocusIn, { passive: true });

  const settleAll = (lines: Element[]) => {
    if (lines.length > 0) {
      gsap.set(lines, { yPercent: 0, clearProps: "transform" });
    }
    secondaryNodes.forEach((node) => {
      gsap.set(node, { y: 0, opacity: 1, clearProps: "transform,opacity" });
    });
  };

  splitInstance = SplitText.create(targets.lead, {
    type: "lines",
    mask: "lines",
    linesClass: "about-split-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.scrollTrigger?.kill();
      activeTimeline?.kill();
      activeTimeline = null;

      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== targets.lead) {
          maskEl.classList.add("about-line-mask");
        }
      });

      if (self.lines.length === 0) return;

      if (hasRevealed) {
        settleAll(self.lines);
        return;
      }

      const rect = targets.section.getBoundingClientRect();
      const alreadyInView =
        typeof window !== "undefined" && rect.top < window.innerHeight * 0.86 && rect.bottom > 0;
      const shouldRunNow = Boolean(options.playImmediately) || alreadyInView;

      const tl = gsap.timeline({
        paused: false,
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasRevealed = true;
          options.onComplete?.();
        },
        scrollTrigger: !shouldRunNow
          ? {
              trigger: targets.section,
              start: anim.revealStart,
              once: true,
              fastScrollEnd: true,
            }
          : undefined,
      });

      if (targets.eyebrow) {
        tl.fromTo(
          targets.eyebrow,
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
          duration: anim.introRevealDuration * k,
          stagger: anim.introLineStagger,
          clearProps: "transform",
        },
        0.04
      );

      if (targets.paragraphs && targets.paragraphs.length > 0) {
        tl.fromTo(
          targets.paragraphs,
          { y: offsetY, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: anim.introBodyDuration * k,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.18
        );
      }

      if (targets.details) {
        tl.fromTo(
          targets.details,
          { y: Math.round(offsetY * 0.85), opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: anim.introBodyDuration * k,
            clearProps: "transform,opacity",
          },
          0.24
        );
      }

      if (targets.action) {
        tl.fromTo(
          targets.action,
          { y: Math.round(offsetY * 0.75), opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: anim.introBodyDuration * k,
            clearProps: "transform,opacity",
          },
          0.32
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

export interface AboutPortraitParallaxOptions {
  wrapper: HTMLElement;
  layer: HTMLElement;
  naturalAspect?: number;
  simplified?: boolean;
}

/**
 * Overscan-safe scroll-driven portrait parallax (Prompt 21 Section 24).
 * Uses `computeParallaxBounds` so image travel never exposes blank edges and
 * caps displacement cleanly across desktop (<= 48px), tablet (<= 24px), and mobile (0px).
 */
export function createAboutPortraitParallax(options: AboutPortraitParallaxOptions): () => void {
  ensureGsapRegistered();
  const { wrapper, layer } = options;
  const anim = aboutConfig.animation;

  let distance = 0;

  const resolveMaxTravel = (viewportWidth: number): number => {
    if (options.simplified || viewportWidth < 768) {
      return anim.portraitParallaxMobilePx;
    }
    if (viewportWidth < 1024) {
      return anim.portraitParallaxTabletPx;
    }
    return anim.portraitParallaxDesktopPx;
  };

  const measure = () => {
    const cap = resolveMaxTravel(window.innerWidth);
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
        scrub: anim.portraitParallaxScrub,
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
