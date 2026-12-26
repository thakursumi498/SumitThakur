"use client";

import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { homepageIntroductionConfig } from "@/config/homepage";

export interface AboutMeButtonProps {
  label?: string;
  ariaLabel?: string;
  href?: string;
  disableMotion?: boolean;
  disableTransition?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * Flagship circular magnetic "About me" editorial button (Prompt 14 Sections 15–21).
 * Charcoal `#1C1D20` resting circle with Electric Blue `#455CE9` curved GSAP fill,
 * tactile magnetic attraction, and App Router `TransitionLink` navigation to `/about`.
 */
export function AboutMeButton({
  label = homepageIntroductionConfig.actionLabel,
  ariaLabel = homepageIntroductionConfig.actionAriaLabel,
  href = homepageIntroductionConfig.actionHref,
  disableMotion = false,
  disableTransition = false,
  onClick,
  className,
}: AboutMeButtonProps) {
  return (
    <CircularMagneticButton
      href={href}
      ariaLabel={ariaLabel}
      size="about"
      variant="charcoal"
      magneticPreset="strong"
      cursorMode="hidden"
      disableMotion={disableMotion}
      disableTransition={disableTransition}
      transitionTitle="About"
      onClick={onClick}
      className={className}
    >
      {label}
    </CircularMagneticButton>
  );
}
