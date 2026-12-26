"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { homepageIntroductionMotionConfig } from "@/config/homepage";
import { attachCurvedCircleFill } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface WorkEmptyStateProps {
  categoryLabel?: string;
  disableMotion?: boolean;
  onReset: () => void;
  className?: string;
}

/**
 * Minimal editorial empty filter state (Prompt 16 Section 32).
 * Zero decorative illustrations; provides an immediate accessible reset to "All".
 */
export function WorkEmptyState({
  categoryLabel,
  disableMotion = false,
  onReset,
  className,
}: WorkEmptyStateProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion;
  const canAnimateFill = !effectiveReduced && capabilities.hasFinePointer && capabilities.canHover;

  useEffect(() => {
    const button = buttonRef.current;
    const fill = fillRef.current;
    if (!button || !fill || !canAnimateFill) return;

    return attachCurvedCircleFill(button, fill, {
      enterDuration: homepageIntroductionMotionConfig.curvedFill.enterDuration,
      exitDuration: homepageIntroductionMotionConfig.curvedFill.exitDuration,
      ease: homepageIntroductionMotionConfig.curvedFill.ease,
      disabled: !canAnimateFill,
    });
  }, [canAnimateFill]);

  const fillMode = effectiveReduced ? "reduced" : canAnimateFill ? "gsap" : "css";

  return (
    <div data-work-empty-state="" className={cn("work-empty-state", className)}>
      <p className="type-heading-lg text-[var(--color-charcoal)]">
        No projects in {categoryLabel ? `${categoryLabel}` : "this category"} yet.
      </p>
      <p className="type-body-regular max-w-lg text-[var(--color-muted-dark-text)]">
        Explore the complete archive to view all published software engineering, AI, and digital
        product projects.
      </p>

      <Magnetic preset="standard" disabled={effectiveReduced}>
        <CursorTarget mode="hidden" as="span" disabled={effectiveReduced} className="inline-flex">
          <button
            ref={buttonRef}
            type="button"
            data-curved-fill={fillMode}
            data-work-reset-filters=""
            onClick={onReset}
            className="more-work-pill mt-2"
          >
            <span aria-hidden="true" ref={fillRef} className="more-work-pill-fill" />
            <span data-magnetic-inner="" className="relative z-10">
              View all work
            </span>
          </button>
        </CursorTarget>
      </Magnetic>
    </div>
  );
}
