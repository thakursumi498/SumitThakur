"use client";

import { useCallback } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Magnetic } from "@/components/interactions/Magnetic";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import { ArrowUp, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { footerConfig } from "@/config/footer";
import { cn } from "@/lib/utils";

export interface BackToTopButtonProps {
  label?: string;
  className?: string;
}

/**
 * Accessible reusable Back-to-Top control (Phase 7.5 Section 16).
 *
 * - Scrolls smoothly via the global Lenis instance (instant under `prefers-reduced-motion`),
 *   with a native `window.scrollTo` fallback.
 * - Never changes URL or route state.
 * - Restores keyboard focus cleanly to `<main id="main-content">` after activation.
 */
export function BackToTopButton({
  label = footerConfig.backToTopLabel,
  className,
}: BackToTopButtonProps) {
  const { scrollToTop } = useSmoothScroll();
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const disableMotion = isReducedMotion || motionProfile === "reduced";

  const handleClick = useCallback(() => {
    try {
      scrollToTop({ immediate: disableMotion, duration: disableMotion ? 0 : 1.05 });
    } catch {
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: disableMotion ? "auto" : "smooth" });
      }
    }

    if (typeof document !== "undefined") {
      const mainEl = document.getElementById("main-content");
      if (mainEl) {
        if (!mainEl.hasAttribute("tabindex")) {
          mainEl.setAttribute("tabindex", "-1");
        }
        mainEl.focus({ preventScroll: true });
      }
    }
  }, [disableMotion, scrollToTop]);

  return (
    <Magnetic preset="subtle" maxOffsetPx={10} disabled={disableMotion}>
      <button
        type="button"
        onClick={handleClick}
        data-back-to-top=""
        data-magnetic-target=""
        className={cn("gf-top-btn", className)}
      >
        <span data-magnetic-inner="" className="inline-flex items-center gap-2">
          <span>{label}</span>
          <span className="gf-top-btn-icon" aria-hidden="true">
            <ArrowUp className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
          </span>
        </span>
      </button>
    </Magnetic>
  );
}
