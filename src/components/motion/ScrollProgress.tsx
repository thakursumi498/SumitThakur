"use client";

import { useRef, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap, ScrollTrigger, useGSAP } from "@/lib/animations";
import { scrollChoreographyConfig } from "@/lib/motion";
import { cn } from "@/lib/utils";

export interface ReadingScrollProgressProps {
  /** Target container to measure reading progress against (defaults to document) */
  targetRef?: RefObject<HTMLElement | null>;
  /** Placement: subtle 2px fixed top edge line or inline hairline */
  position?: "fixed-top" | "inline";
  label?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Minimal GPU-accelerated reading progress indicator (Phase 8.3 Section 22).
 *
 * Mounted selectively on long-form Case Studies (`/work/[slug]`) — never as an intrusive
 * persistent widget across short pages. Animates pure `scaleX` directly via ScrollTrigger
 * with zero per-frame React state updates and hides cleanly in print layouts.
 */
export function ScrollProgress({
  targetRef,
  position = "fixed-top",
  label = "Case study reading progress",
  disabled = false,
  className,
}: ReadingScrollProgressProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const fillRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();

  const isActive =
    !disabled &&
    scrollChoreographyConfig.enabled &&
    scrollChoreographyConfig.caseStudyProgressEnabled;

  useGSAP(
    () => {
      const fill = fillRef.current;
      const track = trackRef.current;
      if (!fill || !track || !isActive) return;

      ensureGsapRegistered();

      const targetEl = targetRef?.current ?? document.documentElement;
      const syncProgress = (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        gsap.set(fill, { scaleX: clamped });
        track.setAttribute("aria-valuenow", String(Math.round(clamped * 100)));
      };

      const st = ScrollTrigger.create({
        trigger: targetEl,
        start: "top top",
        end: "bottom bottom",
        scrub: isReducedMotion || motionProfile === "reduced" ? false : 0.15,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          syncProgress(self.progress);
        },
      });

      syncProgress(st.progress);

      return () => {
        st.kill();
      };
    },
    { dependencies: [isActive, targetRef, isReducedMotion, motionProfile] }
  );

  if (!isActive) return null;

  return (
    <div
      ref={trackRef}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
      data-case-study-progress=""
      className={cn(
        "pointer-events-none h-[2px] w-full overflow-hidden bg-transparent print:hidden",
        position === "fixed-top" ? "fixed top-0 right-0 left-0 z-[var(--z-sticky)]" : "relative",
        className
      )}
    >
      <div
        ref={fillRef}
        style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
        className="h-full w-full bg-[var(--color-electric-blue)]"
      />
    </div>
  );
}
