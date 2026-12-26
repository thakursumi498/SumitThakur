"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import {
  homepageIntroductionMotionConfig,
  homepageProjectMotionConfig,
  homepageSelectedWorkConfig,
} from "@/config/homepage";
import { attachCurvedCircleFill } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface MoreWorkButtonProps {
  label?: string;
  href?: string;
  projectCount?: number;
  showProjectCount?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Dennis Snellenberg-inspired rounded outline pill CTA (`More work ⁶`) centered below
 * the Selected Work divider (Prompt 15 Sections 25–26).
 *
 * Reuses existing `Magnetic`, `attachCurvedCircleFill`, `TransitionLink`, and `CursorTarget`
 * with dynamic published project count (never hardcoded) and solid `#455CE9` reduced-motion hover.
 */
export function MoreWorkButton({
  label = homepageSelectedWorkConfig.moreWorkLabel,
  href = homepageSelectedWorkConfig.moreWorkHref,
  projectCount = 0,
  showProjectCount = homepageSelectedWorkConfig.showProjectCount,
  disableMotion = false,
  disableTransition = false,
  className,
}: MoreWorkButtonProps) {
  const triggerRef = useRef<HTMLAnchorElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion;
  const canAnimateFill = !effectiveReduced && capabilities.hasFinePointer && capabilities.canHover;

  useEffect(() => {
    const trigger = triggerRef.current;
    const fill = fillRef.current;
    if (!trigger || !fill || !canAnimateFill) {
      return;
    }

    return attachCurvedCircleFill(trigger, fill, {
      enterDuration: homepageIntroductionMotionConfig.curvedFill.enterDuration,
      exitDuration: homepageIntroductionMotionConfig.curvedFill.exitDuration,
      ease: homepageIntroductionMotionConfig.curvedFill.ease,
      disabled: !canAnimateFill,
    });
  }, [canAnimateFill]);

  const fillMode = effectiveReduced ? "reduced" : canAnimateFill ? "gsap" : "css";
  const projectNoun = projectCount === 1 ? "project" : "projects";

  return (
    <Magnetic
      preset="standard"
      strength={homepageProjectMotionConfig.magneticStrength}
      innerStrength={homepageProjectMotionConfig.magneticInnerStrength}
      maxOffsetPx={homepageProjectMotionConfig.magneticMaxOffsetPx}
      disabled={effectiveReduced}
    >
      <CursorTarget mode="hidden" as="span" disabled={effectiveReduced} className="inline-flex">
        <TransitionLink
          ref={triggerRef}
          href={href}
          disableTransition={disableTransition}
          data-curved-fill={fillMode}
          data-more-work-button=""
          className={cn("more-work-pill", className)}
        >
          <span
            ref={fillRef}
            aria-hidden="true"
            data-curved-fill-layer=""
            className="more-work-pill-fill"
          />
          <span data-magnetic-inner="" className="relative z-10 inline-flex items-baseline">
            <span>{label}</span>
            {showProjectCount && projectCount > 0 ? (
              <span className="more-work-count">
                <span className="sr-only"> (</span>
                {projectCount}
                <span className="sr-only"> {projectNoun})</span>
              </span>
            ) : null}
          </span>
        </TransitionLink>
      </CursorTarget>
    </Magnetic>
  );
}
