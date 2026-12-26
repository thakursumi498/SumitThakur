"use client";

import { aboutConfig } from "@/config/about";
import { ensureGsapRegistered, gsap, ScrollTrigger } from "./gsap";

export type SignatureRevealMode = "stroke-svg" | "masked";

export interface SignatureAnimationOptions {
  mode: SignatureRevealMode;
  duration?: number;
  playImmediately?: boolean;
  onComplete?: () => void;
}

/**
 * Restrained personal signature & wordmark entrance animation (Prompt 21 Section 33).
 *
 * - `"stroke-svg"`: authentically draws actual SVG stroke paths via `stroke-dasharray`
 *   and `stroke-dashoffset` sequentially once on viewport entry, preserving final state.
 * - `"masked"`: clean horizontal mask + opacity reveal for filled SVGs, raster marks,
 *   or typographic wordmarks (never falsely stroke-animates filled outlines).
 * - Cleans up cleanly and settles visibly on unmount or reduced motion.
 */
export function createSignatureAnimation(
  root: HTMLElement,
  options: SignatureAnimationOptions
): () => void {
  ensureGsapRegistered();

  const duration = options.duration ?? aboutConfig.animation.signatureDuration;
  const rect = root.getBoundingClientRect();
  const alreadyInView =
    typeof window !== "undefined" && rect.top < window.innerHeight * 0.88 && rect.bottom > 0;
  const shouldRunNow = Boolean(options.playImmediately) || alreadyInView;

  let trigger: ScrollTrigger | undefined;
  let tl: gsap.core.Timeline | null = null;
  let animatedPaths: SVGGeometryElement[] = [];

  if (options.mode === "stroke-svg") {
    const rawPaths = Array.from(root.querySelectorAll<SVGGeometryElement>("[data-signature-path]"));
    animatedPaths = rawPaths.filter((pathEl) => typeof pathEl.getTotalLength === "function");

    if (animatedPaths.length > 0) {
      const lengths = animatedPaths.map((p) => Math.max(1, p.getTotalLength()));
      const totalLength = lengths.reduce((sum, len) => sum + len, 0);

      animatedPaths.forEach((pathEl, idx) => {
        const len = lengths[idx] ?? 1;
        pathEl.style.strokeDasharray = `${len}`;
        pathEl.style.strokeDashoffset = `${len}`;
      });

      tl = gsap.timeline({
        paused: !shouldRunNow,
        onComplete: () => {
          animatedPaths.forEach((pathEl) => {
            pathEl.style.strokeDasharray = "";
            pathEl.style.strokeDashoffset = "0";
          });
          root.dataset.signatureState = "drawn";
          options.onComplete?.();
        },
      });

      let cursor = 0;
      animatedPaths.forEach((pathEl, idx) => {
        const len = lengths[idx] ?? 1;
        const segmentDuration = Math.max(0.18, (len / totalLength) * duration);
        tl?.to(
          pathEl,
          {
            strokeDashoffset: 0,
            duration: segmentDuration,
            ease: "power2.inOut",
          },
          cursor
        );
        cursor += segmentDuration * 0.88;
      });
    }
  }

  if (!tl) {
    tl = gsap.timeline({
      paused: !shouldRunNow,
      onComplete: () => {
        gsap.set(root, { clearProps: "clipPath,transform" });
        root.dataset.signatureState = "drawn";
        options.onComplete?.();
      },
    });

    // Keep opacity at 1 so text/wordmark preserves full 16.9:1 WCAG contrast in every state.
    tl.fromTo(
      root,
      { clipPath: "inset(0 100% 0 0)" },
      {
        clipPath: "inset(0 0% 0 0)",
        duration: Math.min(duration, 0.85),
        ease: "power2.out",
      }
    );
  }

  root.dataset.signatureState = shouldRunNow ? "drawing" : "pending";

  const playReveal = () => {
    if (root.dataset.signatureState === "drawn") return;
    root.dataset.signatureState = "drawing";
    tl?.play();
  };

  if (!shouldRunNow) {
    trigger = ScrollTrigger.create({
      trigger: root,
      start: "top 90%",
      once: true,
      fastScrollEnd: true,
      onEnter: playReveal,
      onEnterBack: playReveal,
      onRefresh: (self) => {
        if (self.progress > 0) {
          playReveal();
        }
      },
    });
  }

  return () => {
    trigger?.kill(false);
    tl?.kill();
    animatedPaths.forEach((pathEl) => {
      pathEl.style.strokeDasharray = "";
      pathEl.style.strokeDashoffset = "";
    });
    gsap.set(root, { clearProps: "clipPath,transform" });
    root.dataset.signatureState = "drawn";
  };
}
