import type { Ref } from "react";
import { cn } from "@/lib/utils";
import { AboutMeButton } from "./AboutMeButton";

export interface IntroductionActionsProps {
  parallaxRef?: Ref<HTMLDivElement>;
  revealRef?: Ref<HTMLDivElement>;
  label?: string;
  ariaLabel?: string;
  href?: string;
  isParallaxActive?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  onActionClick?: () => void;
  className?: string;
}

/**
 * Isolated action placement & ScrollTrigger parallax wrapper for the circular `About me` CTA
 * (Prompt 14 Sections 16 & 19). Keeps scroll parallax (`parallaxRef`) completely separated
 * from reveal entrance (`revealRef`), magnetic physics, curved fill, and inner text offset.
 */
export function IntroductionActions({
  parallaxRef,
  revealRef,
  label,
  ariaLabel,
  href,
  isParallaxActive = false,
  disableMotion = false,
  disableTransition = false,
  onActionClick,
  className,
}: IntroductionActionsProps) {
  return (
    <div className={cn("intro-actions", className)}>
      <div
        ref={parallaxRef}
        data-intro-parallax-wrapper=""
        data-intro-parallax-active={isParallaxActive ? "true" : "false"}
      >
        <div ref={revealRef} data-intro-action-reveal="">
          <AboutMeButton
            label={label}
            ariaLabel={ariaLabel}
            href={href}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
            onClick={onActionClick}
          />
        </div>
      </div>
    </div>
  );
}
