"use client";

import { ensureGsapRegistered, gsap, SplitText } from "./gsap";

export interface CurvedCircleFillOptions {
  enterDuration?: number;
  exitDuration?: number;
  ease?: string;
  disabled?: boolean;
}

/**
 * Attaches a Dennis Snellenberg-inspired curved circular background fill
 * onto an oversized circular dome layer (`150% × 150%`, `border-radius: 50%`).
 *
 * Behaviour:
 * - Enter: curved leading edge sweeps smoothly upward from below (`106% -> 0%`).
 * - Leave: curved trailing edge continues gracefully upward out the top (`0% -> -106%`),
 *   then resets seamlessly below (`106%`) once hidden outside the circular overflow mask.
 * - Focus-visible: fills smoothly for keyboard clarity; exits cleanly on blur.
 * - Strictly disabled on touch/coarse pointers and `prefers-reduced-motion`.
 */
export function attachCurvedCircleFill(
  triggerElement: HTMLElement,
  fillLayer: HTMLElement,
  options: CurvedCircleFillOptions = {}
): () => void {
  if (options.disabled || typeof window === "undefined") {
    return () => {};
  }

  ensureGsapRegistered();

  const enterDuration = options.enterDuration ?? 0.5;
  const exitDuration = options.exitDuration ?? 0.46;
  const ease = options.ease ?? "power3.inOut";

  gsap.set(fillLayer, { x: 0, y: 0, yPercent: 106, force3D: true });

  const animateIn = () => {
    gsap.killTweensOf(fillLayer);
    const currentY = Number(gsap.getProperty(fillLayer, "yPercent"));
    // If resting above after an exit or mid-exit above center, snap cleanly below first
    if (currentY <= -95) {
      gsap.set(fillLayer, { x: 0, y: 0, yPercent: 106 });
    }
    gsap.to(fillLayer, {
      x: 0,
      y: 0,
      yPercent: 0,
      duration: enterDuration,
      ease,
      overwrite: "auto",
      force3D: true,
    });
  };

  const animateOut = () => {
    gsap.killTweensOf(fillLayer);
    gsap.to(fillLayer, {
      x: 0,
      y: 0,
      yPercent: -106,
      duration: exitDuration,
      ease,
      overwrite: "auto",
      force3D: true,
      onComplete: () => {
        gsap.set(fillLayer, { x: 0, y: 0, yPercent: 106 });
      },
    });
  };

  const handlePointerEnter = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    animateIn();
  };

  const handlePointerLeave = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    animateOut();
  };

  const handleFocus = () => {
    if (triggerElement.matches(":focus-visible")) {
      animateIn();
    }
  };

  const handleBlur = () => {
    animateOut();
  };

  triggerElement.addEventListener("pointerenter", handlePointerEnter, { passive: true });
  triggerElement.addEventListener("pointerleave", handlePointerLeave, { passive: true });
  triggerElement.addEventListener("focus", handleFocus);
  triggerElement.addEventListener("blur", handleBlur);

  return () => {
    triggerElement.removeEventListener("pointerenter", handlePointerEnter);
    triggerElement.removeEventListener("pointerleave", handlePointerLeave);
    triggerElement.removeEventListener("focus", handleFocus);
    triggerElement.removeEventListener("blur", handleBlur);
    gsap.killTweensOf(fillLayer);
    gsap.set(fillLayer, { clearProps: "transform" });
  };
}

export interface IntroductionRevealTargets {
  section: HTMLElement;
  statement: HTMLElement;
  description: HTMLElement | null;
  actionReveal?: HTMLElement | null;
}

export interface IntroductionRevealOptions {
  revealDuration?: number;
  lineStagger?: number;
  triggerPosition?: string;
  descriptionDelay?: number;
  descriptionDuration?: number;
  descriptionDistancePx?: number;
  simplified?: boolean;
  /** Play immediately on mount (used inside dev playground Replay controls) */
  playImmediately?: boolean;
  onLinesMeasured?: (lineCount: number) => void;
  onRevealStateChange?: (revealed: boolean) => void;
}

/**
 * Coordinates the Personal Introduction section reveal inside ONE GSAP timeline:
 * - Responsive GSAP 3.15 `SplitText` (`type: "lines"`, `mask: "lines"`, `autoSplit: true`, `aria: "none"`)
 *   so text wraps naturally at every viewport width with zero duplicate SR nodes.
 * - Masked upward line emergence paired with delayed supporting paragraph reveal.
 * - Safeguards fast scrolling, Back/Forward scroll restoration, and post-reveal resizes
 *   so visible text never disappears or gets stuck hidden.
 */
export function createIntroductionReveal(
  targets: IntroductionRevealTargets,
  options: IntroductionRevealOptions = {}
): () => void {
  ensureGsapRegistered();

  const {
    revealDuration = 0.85,
    lineStagger = 0.085,
    triggerPosition = "top 80%",
    descriptionDelay = 0.14,
    descriptionDuration = 0.72,
    descriptionDistancePx = 22,
    simplified = false,
    playImmediately = false,
    onLinesMeasured,
    onRevealStateChange,
  } = options;

  const resolvedDuration = simplified ? Math.min(revealDuration, 0.62) : revealDuration;
  const resolvedStagger = simplified ? Math.min(lineStagger, 0.06) : lineStagger;
  const resolvedDescDuration = simplified
    ? Math.min(descriptionDuration, 0.55)
    : descriptionDuration;
  const resolvedDescDistance = simplified
    ? Math.round(descriptionDistancePx * 0.65)
    : descriptionDistancePx;

  let activeTimeline: gsap.core.Timeline | null = null;
  let splitInstance: SplitText | null = null;
  let hasRevealed = false;

  const handleSectionFocusIn = () => {
    if (!hasRevealed && activeTimeline) {
      activeTimeline.scrollTrigger?.kill();
      activeTimeline.play();
    }
  };

  targets.section.addEventListener("focusin", handleSectionFocusIn, { passive: true });

  const settleAllImmediately = (lines: Element[]) => {
    if (lines.length > 0) {
      gsap.set(lines, { yPercent: 0, opacity: 1, clearProps: "transform,opacity" });
    }
    if (targets.description) {
      gsap.set(targets.description, { y: 0, opacity: 1, clearProps: "transform,opacity" });
    }
    if (targets.actionReveal) {
      gsap.set(targets.actionReveal, { y: 0, opacity: 1, clearProps: "transform,opacity" });
    }
  };

  splitInstance = SplitText.create(targets.statement, {
    type: "lines",
    mask: "lines",
    linesClass: "intro-split-line",
    autoSplit: true,
    aria: "none",
    onSplit(self) {
      activeTimeline?.scrollTrigger?.kill();
      activeTimeline?.kill();
      activeTimeline = null;

      // Apply subtle descender cushion on generated line masks without altering layout rhythm
      self.lines.forEach((lineEl) => {
        const maskEl = lineEl.parentElement;
        if (maskEl && maskEl !== targets.statement) {
          maskEl.classList.add("intro-line-mask");
        }
      });

      onLinesMeasured?.(self.lines.length);

      if (self.lines.length === 0) {
        return;
      }

      if (hasRevealed) {
        settleAllImmediately(self.lines);
        return;
      }

      const rect = targets.section.getBoundingClientRect();
      const alreadyInView =
        typeof window !== "undefined" && rect.top < window.innerHeight * 0.84 && rect.bottom > 0;

      const shouldRunNow = playImmediately || alreadyInView;

      const tl = gsap.timeline({
        paused: false,
        defaults: { ease: "power3.out" },
        onComplete: () => {
          hasRevealed = true;
          onRevealStateChange?.(true);
        },
        scrollTrigger: !shouldRunNow
          ? {
              trigger: targets.section,
              start: triggerPosition,
              once: true,
              fastScrollEnd: true,
            }
          : undefined,
      });

      // Pure masked vertical emergence (zero translucent pre-scroll text -> 100% WCAG contrast)
      tl.fromTo(
        self.lines,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: resolvedDuration,
          stagger: resolvedStagger,
          clearProps: "transform",
        },
        0
      );

      if (targets.description) {
        tl.fromTo(
          targets.description,
          { y: resolvedDescDistance, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: resolvedDescDuration,
            clearProps: "transform,opacity",
          },
          descriptionDelay
        );
      }

      if (targets.actionReveal) {
        tl.fromTo(
          targets.actionReveal,
          { y: Math.round(resolvedDescDistance * 0.8), opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: resolvedDescDuration,
            clearProps: "transform,opacity",
          },
          descriptionDelay + 0.08
        );
      }

      activeTimeline = tl;
      return tl;
    },
  });

  return () => {
    targets.section.removeEventListener("focusin", handleSectionFocusIn);
    activeTimeline?.scrollTrigger?.kill();
    activeTimeline?.kill();
    activeTimeline = null;

    if (targets.description) {
      gsap.killTweensOf(targets.description);
      gsap.set(targets.description, { clearProps: "transform,opacity" });
    }
    if (targets.actionReveal) {
      gsap.killTweensOf(targets.actionReveal);
      gsap.set(targets.actionReveal, { clearProps: "transform,opacity" });
    }

    if (splitInstance) {
      splitInstance.kill();
      splitInstance.revert();
      splitInstance = null;
    }
  };
}

export interface ButtonParallaxOptions {
  /** Total vertical travel distance in pixels (e.g., 56 => +28px to -28px) */
  distancePx?: number;
  scrub?: number;
  disabled?: boolean;
}

/**
 * Scrubbed vertical GSAP ScrollTrigger parallax isolated on the circular CTA's
 * dedicated outermost wrapper so it never conflicts with magnetic or hover-fill transforms.
 */
export function createButtonScrollParallax(
  sectionElement: HTMLElement,
  parallaxWrapper: HTMLElement,
  options: ButtonParallaxOptions = {}
): () => void {
  if (options.disabled || typeof window === "undefined") {
    return () => {};
  }

  ensureGsapRegistered();

  const distance = options.distancePx ?? 52;
  const half = Math.round(distance / 2);

  const tween = gsap.fromTo(
    parallaxWrapper,
    { y: half },
    {
      y: -half,
      ease: "none",
      force3D: true,
      scrollTrigger: {
        trigger: sectionElement,
        start: "top bottom",
        end: "bottom top",
        scrub: options.scrub ?? 0.75,
        invalidateOnRefresh: true,
      },
    }
  );

  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
    gsap.set(parallaxWrapper, { clearProps: "transform" });
  };
}
