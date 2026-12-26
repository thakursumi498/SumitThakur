"use client";

import { useEffect, useRef } from "react";
import { NAVIGATION_CONFIG } from "@/config/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Magnetic } from "@/components/interactions/Magnetic";
import { ensureGsapRegistered, gsap } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { HamburgerIcon } from "./HamburgerIcon";
import { useNavigationContext } from "./NavigationProvider";

export interface FloatingMenuButtonProps {
  /** Render inline inside dev playgrounds rather than fixed top-right */
  inlinePreview?: boolean;
  className?: string;
}

/**
 * Signature floating circular magnetic hamburger/close trigger (Prompt 10 Sections 7–10).
 *
 * - Enters smoothly via GSAP (`scale: 0.6 -> 1`, `opacity: 0 -> 1`, subtle `y` settle)
 *   after scrolling past the header hysteresis threshold, or remains visible while open.
 * - Exits cleanly when returning to top, disabling pointer events and removing itself
 *   from keyboard Tab order (`tabIndex={-1}`, `aria-hidden="true"`).
 * - Integrates the Prompt 09 GSAP magnetic engine (`preset="subtle"`) and morphs cleanly
 *   into the Electric Blue `#455CE9` close control when the curved drawer opens.
 */
export function FloatingMenuButton({ inlinePreview = false, className }: FloatingMenuButtonProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const { isOpen, isFloatingVisible, controlsId, toggleMenu } = useNavigationContext();
  const { isReducedMotion } = useAnimationContext();

  const shouldShow = inlinePreview || (isFloatingVisible && !isOpen);

  useEffect(() => {
    if (inlinePreview) return;
    const anchor = anchorRef.current;
    if (!anchor) return;

    // Blur focused trigger BEFORE marking container inert so browsers never emit
    // "Blocked aria-hidden on an element because its descendant retained focus".
    if (!shouldShow) {
      if (buttonRef.current && document.activeElement === buttonRef.current) {
        buttonRef.current.blur();
      }
      anchor.inert = true;
    } else {
      anchor.inert = false;
    }

    ensureGsapRegistered();

    if (isReducedMotion) {
      gsap.set(anchor, {
        scale: shouldShow ? 1 : 0.95,
        y: 0,
        autoAlpha: shouldShow ? 1 : 0,
        pointerEvents: shouldShow ? "auto" : "none",
      });
      return;
    }

    gsap.to(anchor, {
      scale: shouldShow ? 1 : 0.6,
      y: shouldShow ? 0 : -10,
      autoAlpha: shouldShow ? 1 : 0,
      duration: NAVIGATION_CONFIG.timings.floatingButtonSec,
      ease: shouldShow ? "power3.out" : "power2.in",
      overwrite: "auto",
      onStart: () => {
        if (shouldShow) {
          anchor.style.pointerEvents = "auto";
        }
      },
      onComplete: () => {
        if (!shouldShow) {
          anchor.style.pointerEvents = "none";
        }
      },
    });
  }, [shouldShow, isReducedMotion, inlinePreview]);

  const buttonNode = (
    <Magnetic preset="subtle">
      <button
        ref={buttonRef}
        type="button"
        tabIndex={shouldShow ? 0 : -1}
        aria-expanded={isOpen}
        aria-controls={controlsId}
        aria-label={isOpen ? "Close navigation" : "Open navigation"}
        data-floating-menu-button=""
        data-menu-open={isOpen ? "true" : "false"}
        onClick={(e) => toggleMenu(e.currentTarget)}
        className={cn(
          "group/navbtn ds-fill-trigger nav-floating-trigger h-14 w-14 md:h-[4.25rem] md:w-[4.25rem] lg:h-[5.125rem] lg:w-[5.125rem] 2xl:h-[5.75rem] 2xl:w-[5.75rem]",
          className
        )}
      >
        <span
          aria-hidden="true"
          data-button-fill=""
          className="ds-fill-layer bg-[var(--color-electric-blue)]"
        />
        <span
          data-magnetic-inner=""
          className="relative z-10 inline-flex items-center justify-center"
        >
          <HamburgerIcon isOpen={isOpen} />
        </span>
      </button>
    </Magnetic>
  );

  if (inlinePreview) {
    return buttonNode;
  }

  return (
    <div
      ref={anchorRef}
      data-floating-menu-anchor=""
      data-menu-open={isOpen ? "true" : "false"}
      data-visible={shouldShow ? "true" : "false"}
      className="nav-floating-anchor"
      style={{
        opacity: 0,
        visibility: "hidden",
        pointerEvents: "none",
        transform: "scale(0.6) translateY(-10px)",
      }}
    >
      {buttonNode}
    </div>
  );
}
