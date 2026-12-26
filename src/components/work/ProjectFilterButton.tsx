"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { homepageIntroductionMotionConfig } from "@/config/homepage";
import { attachCurvedCircleFill } from "@/lib/animations";
import type { WorkCategoryWithCount } from "@/types";
import { cn } from "@/lib/utils";

export interface ProjectFilterButtonProps {
  category: WorkCategoryWithCount;
  active: boolean;
  showCount?: boolean;
  disableMotion?: boolean;
  onSelect: () => void;
  className?: string;
}

/**
 * Editorial pill-shaped project category filter button (Prompt 16 Sections 12–13, 39).
 *
 * - Default: Pure White `#FFFFFF` bg, Charcoal `#1C1D20` text, thin `#D8D8D8` border.
 * - Active (`aria-pressed="true"`): Charcoal `#1C1D20` bg, Pure White text (always distinct on hover).
 * - Inactive hover: Curved Electric Blue `#455CE9` dome fill + subtle magnetic pull (`preset="subtle"`).
 * - Reduced motion: Instant solid `#455CE9` hover state with zero displacement.
 */
export function ProjectFilterButton({
  category,
  active,
  showCount = true,
  disableMotion = false,
  onSelect,
  className,
}: ProjectFilterButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion;
  const canAnimateFill =
    !effectiveReduced && !active && capabilities.hasFinePointer && capabilities.canHover;

  useEffect(() => {
    const button = buttonRef.current;
    const fill = fillRef.current;
    if (!button || !fill || !canAnimateFill) {
      return;
    }

    return attachCurvedCircleFill(button, fill, {
      enterDuration: homepageIntroductionMotionConfig.curvedFill.enterDuration,
      exitDuration: homepageIntroductionMotionConfig.curvedFill.exitDuration,
      ease: homepageIntroductionMotionConfig.curvedFill.ease,
      disabled: !canAnimateFill,
    });
  }, [canAnimateFill]);

  const fillMode = effectiveReduced ? "reduced" : canAnimateFill ? "gsap" : "css";
  const countNoun = category.count === 1 ? "project" : "projects";

  return (
    <Magnetic preset="subtle" disabled={effectiveReduced}>
      <CursorTarget mode="hidden" as="span" disabled={effectiveReduced} className="inline-flex">
        <button
          ref={buttonRef}
          type="button"
          aria-pressed={active}
          data-work-filter={category.id}
          data-active={active ? "true" : "false"}
          data-curved-fill={fillMode}
          onClick={onSelect}
          className={cn("work-filter-pill", className)}
        >
          <span aria-hidden="true" ref={fillRef} className="work-filter-pill-fill" />
          <span data-magnetic-inner="" className="relative z-10 inline-flex items-baseline">
            <span>{category.label}</span>
            {showCount ? (
              <>
                <span className="work-filter-count">
                  <span className="sr-only"> </span>
                  {category.count}
                </span>
                <span className="sr-only"> {countNoun}</span>
              </>
            ) : null}
          </span>
        </button>
      </CursorTarget>
    </Magnetic>
  );
}
