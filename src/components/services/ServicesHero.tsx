"use client";

import { useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { TextReveal } from "@/components/animations";
import { ArrowDownRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { servicesConfig, servicesMotionConfig } from "@/config/services";
import { ensureGsapRegistered, gsap, scrollToAnchor, useGSAP } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface ServicesHeroProps {
  eyebrow?: string;
  headline?: string;
  supportingDescription?: string;
  serviceCount?: number;
  targetAnchorId?: string;
  headingAs?: "h1" | "h2";
  disableMotion?: boolean;
  className?: string;
}

/**
 * Monumental Pure White Editorial Services Hero (Prompt 28 Sections 14–19).
 *
 * Coordinates entrance with preloader & global route transition readiness, renders
 * one semantic `<h1>`, a concise right-aligned supporting thesis, an interactive
 * Lenis anchor arrow, and a `1px` scaleX divider. Fully visible without JavaScript.
 */
export function ServicesHero({
  eyebrow = servicesConfig.hero.eyebrow,
  headline = servicesConfig.hero.headline,
  supportingDescription = servicesConfig.hero.supportingDescription,
  serviceCount = 0,
  targetAnchorId = "services-index",
  headingAs = "h1",
  disableMotion = false,
  className,
}: ServicesHeroProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: routePhase } = usePageTransition();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isReady = !isPreloaderActive && (routePhase === "idle" || routePhase === "entering");

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || effectiveReduced || !isReady) return;

      ensureGsapRegistered();
      const eyebrowEl = root.querySelector("[data-srv-hero-eyebrow]");
      const descEl = root.querySelector("[data-srv-hero-desc]");
      const arrowEl = root.querySelector("[data-srv-hero-arrow]");
      const ruleEl = root.querySelector("[data-srv-hero-rule]");

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (eyebrowEl) {
        tl.fromTo(
          eyebrowEl,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.55, clearProps: "transform,opacity" },
          0.05
        );
      }
      if (descEl) {
        tl.fromTo(
          descEl,
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: servicesMotionConfig.heroDescriptionDuration,
            clearProps: "transform,opacity",
          },
          0.25
        );
      }
      if (arrowEl) {
        tl.fromTo(
          arrowEl,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: 0.6, clearProps: "transform,opacity" },
          0.32
        );
      }
      if (ruleEl) {
        tl.fromTo(
          ruleEl,
          { scaleX: 0, transformOrigin: "left center" },
          {
            scaleX: 1,
            duration: servicesMotionConfig.dividerRevealDuration,
            ease: "power3.inOut",
            clearProps: "transform",
          },
          0.2
        );
      }
    },
    { scope: rootRef, dependencies: [effectiveReduced, isReady], revertOnUpdate: true }
  );

  const handleAnchorClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToAnchor(`#${targetAnchorId}`, {
      updateHash: false,
      headerOffset: 88,
      immediate: effectiveReduced,
    });
  };

  return (
    <header
      ref={rootRef}
      data-surface="light"
      data-services-hero=""
      className={cn("srv-hero", className)}
    >
      <div className="about-container">
        <div className="srv-hero-top" data-srv-hero-eyebrow="">
          <p className="srv-eyebrow">{eyebrow}</p>
          {serviceCount > 0 ? (
            <p className="srv-hero-count">
              {String(serviceCount).padStart(2, "0")}{" "}
              {serviceCount === 1 ? "discipline" : "disciplines"}
            </p>
          ) : null}
        </div>

        <TextReveal
          as={headingAs}
          className="srv-hero-heading"
          duration={servicesMotionConfig.heroHeadlineDuration}
          stagger={servicesMotionConfig.heroHeadlineStagger}
          disabled={effectiveReduced || !isReady}
        >
          {headline}
        </TextReveal>

        <div className="srv-hero-bottom">
          <p className="srv-hero-desc" data-srv-hero-desc="">
            {supportingDescription}
          </p>

          <a
            href={`#${targetAnchorId}`}
            onClick={handleAnchorClick}
            aria-label={servicesConfig.hero.arrowLabel}
            data-srv-hero-arrow=""
            className="srv-hero-arrow-link"
          >
            <ArrowDownRight
              className="srv-hero-arrow-icon"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="srv-hero-rule" data-srv-hero-rule="" aria-hidden="true" />
      </div>
    </header>
  );
}
