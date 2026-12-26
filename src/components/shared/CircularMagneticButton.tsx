"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import { homepageIntroductionMotionConfig } from "@/config/homepage";
import { attachCurvedCircleFill } from "@/lib/animations";
import type { CursorMode, MagneticPresetName } from "@/types/interactions";
import { cn } from "@/lib/utils";

export type CircularMagneticButtonSize = "about" | "md" | "lg";
export type CircularMagneticButtonVariant = "charcoal" | "blue" | "white";

export interface CircularMagneticButtonProps {
  children: ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  ariaBusy?: boolean;
  ariaLabel?: string;
  size?: CircularMagneticButtonSize;
  variant?: CircularMagneticButtonVariant;
  magneticPreset?: MagneticPresetName;
  outerStrength?: number;
  innerStrength?: number;
  maxOffsetPx?: number;
  returnDuration?: number;
  /** Cursor behavior over the circular button (default "hidden" so no redundant label overlaps CTA) */
  cursorMode?: CursorMode;
  /** Render a native external anchor (`target="_blank" rel="noopener noreferrer"`) bypassing internal transitions */
  external?: boolean;
  /** Disable magnetic pull & curved fill motion cleanly (e.g. reduced-motion preview) */
  disableMotion?: boolean;
  /** Bypass TransitionProvider (e.g. inside playground preview) */
  disableTransition?: boolean;
  /** Destination title displayed inside the curved SVG page transition overlay */
  transitionTitle?: string;
  className?: string;
}

const SIZE_CLASSES: Record<CircularMagneticButtonSize, string> = {
  about: "circular-magnetic-cta--about",
  md: "circular-magnetic-cta--md",
  lg: "circular-magnetic-cta--lg",
};

const VARIANT_STYLES: Record<
  CircularMagneticButtonVariant,
  { base: string; fill: string; hoverText?: string }
> = {
  charcoal: {
    base: "circular-magnetic-cta--charcoal",
    fill: "bg-[var(--color-electric-blue)]",
  },
  blue: {
    base: "circular-magnetic-cta--blue",
    fill: "bg-[var(--color-electric-blue-hover)]",
  },
  white: {
    base: "circular-magnetic-cta--white",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText:
      "group-hover/cta:text-[var(--color-white)] group-focus-visible/cta:text-[var(--color-white)]",
  },
};

/**
 * Reusable Dennis Snellenberg-inspired Circular Magnetic CTA (Prompt 14).
 *
 * Enforces strict transform separation across dedicated layers:
 * - Outer `Magnetic` stationary hit box + `quickTo` visual container (`x/y`)
 * - Action element (`TransitionLink` or `<button>`) housing curved dome fill (`yPercent`)
 * - Inner `[data-magnetic-inner]` label (`x/y` parallax)
 * Automatically simplifies to crisp solid color transition on touch & `prefers-reduced-motion`.
 */
export function CircularMagneticButton({
  children,
  href,
  onClick,
  type = "button",
  disabled = false,
  ariaBusy = false,
  ariaLabel,
  size = "about",
  variant = "charcoal",
  magneticPreset = "strong",
  outerStrength = homepageIntroductionMotionConfig.magnetic.outerStrength,
  innerStrength = homepageIntroductionMotionConfig.magnetic.innerStrength,
  maxOffsetPx = homepageIntroductionMotionConfig.magnetic.maxOffsetPx,
  returnDuration = homepageIntroductionMotionConfig.magnetic.returnDuration,
  cursorMode = "hidden",
  external = false,
  disableMotion = false,
  disableTransition = false,
  transitionTitle,
  className,
}: CircularMagneticButtonProps) {
  const triggerRef = useRef<HTMLElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion || disabled;
  const canAnimateCurvedFill =
    !effectiveReduced && capabilities.hasFinePointer && capabilities.canHover;

  useEffect(() => {
    const trigger = triggerRef.current;
    const fill = fillRef.current;
    if (!trigger || !fill || !canAnimateCurvedFill) {
      return;
    }

    return attachCurvedCircleFill(trigger, fill, {
      enterDuration: homepageIntroductionMotionConfig.curvedFill.enterDuration,
      exitDuration: homepageIntroductionMotionConfig.curvedFill.exitDuration,
      ease: homepageIntroductionMotionConfig.curvedFill.ease,
      disabled: !canAnimateCurvedFill,
    });
  }, [canAnimateCurvedFill]);

  const variantStyle = VARIANT_STYLES[variant];
  const fillMode = effectiveReduced ? "reduced" : canAnimateCurvedFill ? "gsap" : "css";

  const actionClassName = cn(
    "group/cta circular-magnetic-cta",
    SIZE_CLASSES[size],
    variantStyle.base,
    className
  );

  const innerMarkup = (
    <>
      <span
        ref={fillRef}
        aria-hidden="true"
        data-curved-fill-layer=""
        className={cn("circular-magnetic-fill", variantStyle.fill)}
      />
      <span
        data-magnetic-inner=""
        className={cn(
          "relative z-10 inline-flex items-center justify-center px-4 transition-colors duration-300",
          variantStyle.hoverText
        )}
      >
        {children}
      </span>
    </>
  );

  const actionElement = href ? (
    external ? (
      <a
        ref={(node) => {
          triggerRef.current = node;
        }}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onClick={onClick}
        data-curved-fill={fillMode}
        data-circular-magnetic-cta=""
        data-external-link="true"
        className={actionClassName}
      >
        {innerMarkup}
      </a>
    ) : (
      <TransitionLink
        ref={(node) => {
          triggerRef.current = node;
        }}
        href={href}
        aria-label={ariaLabel}
        disableTransition={disableTransition}
        transitionTitle={transitionTitle}
        onClick={onClick}
        data-curved-fill={fillMode}
        data-circular-magnetic-cta=""
        className={actionClassName}
      >
        {innerMarkup}
      </TransitionLink>
    )
  ) : (
    <button
      ref={(node) => {
        triggerRef.current = node;
      }}
      type={type}
      disabled={disabled}
      aria-busy={ariaBusy || undefined}
      aria-label={ariaLabel}
      onClick={onClick}
      data-curved-fill={fillMode}
      data-circular-magnetic-cta=""
      className={actionClassName}
    >
      {innerMarkup}
    </button>
  );

  return (
    <Magnetic
      preset={magneticPreset}
      strength={outerStrength}
      innerStrength={innerStrength}
      maxOffsetPx={maxOffsetPx}
      returnDuration={returnDuration}
      disabled={effectiveReduced}
    >
      <CursorTarget mode={cursorMode} as="span" disabled={effectiveReduced} className="inline-flex">
        {actionElement}
      </CursorTarget>
    </Magnetic>
  );
}
