"use client";

import { useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { contactConfig } from "@/config/contact";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";
import type { ContactPageData } from "@/types/contact";
import { ContactDetails } from "./ContactDetails";
import { ContactForm } from "./ContactForm";
import { ContactHero } from "./ContactHero";

export interface ContactPageProps {
  data: ContactPageData;
}

/**
 * Full-width Dark Charcoal (`#1C1D20`) Editorial Contact Page (Phase 7.1).
 *
 * Coordinates GSAP entrance choreography with the existing `PageTransitionProvider`
 * and `useAnimationContext()`, clears transforms immediately on completion so active
 * form inputs never shift while typing, and respects `prefers-reduced-motion`.
 */
export function ContactPage({ data }: ContactPageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedEntranceRef = useRef(false);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { phase: transitionPhase } = usePageTransition();

  const shouldAnimate = !isReducedMotion && motionProfile !== "reduced";
  const isTransitionBusy = transitionPhase === "exiting" || transitionPhase === "covered";

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || !shouldAnimate || isTransitionBusy || hasPlayedEntranceRef.current) {
        return;
      }

      hasPlayedEntranceRef.current = true;
      ensureGsapRegistered();

      const heroEyebrow = root.querySelector<HTMLElement>("[data-ct-hero-eyebrow]");
      const heroLines = root.querySelectorAll<HTMLElement>("[data-ct-hero-line]");
      const heroPortrait = root.querySelector<HTMLElement>("[data-ct-hero-portrait]");
      const heroSupporting = root.querySelector<HTMLElement>("[data-ct-hero-supporting]");
      const heroAside = root.querySelector<HTMLElement>("[data-ct-hero-aside]");
      const dividers = root.querySelectorAll<HTMLElement>("[data-ct-divider]");
      const formRows = root.querySelectorAll<HTMLElement>("[data-ct-form-row]");
      const detailsPanel = root.querySelector<HTMLElement>("[data-contact-details]");

      const isSimplified = motionProfile === "simplified";
      const tl = gsap.timeline({
        defaults: { ease: MOTION_TOKENS.easings.entrance },
      });

      if (heroEyebrow) {
        tl.from(
          heroEyebrow,
          { opacity: 0, y: 12, duration: 0.55, clearProps: "transform,opacity" },
          0.04
        );
      }

      if (heroLines.length > 0) {
        tl.from(
          heroLines,
          {
            yPercent: isSimplified ? 45 : 108,
            opacity: 0,
            duration: isSimplified ? 0.65 : contactConfig.motion.headlineDuration,
            stagger: contactConfig.motion.headlineStagger,
            clearProps: "transform,opacity",
          },
          0.08
        );
      }

      if (heroPortrait) {
        tl.from(
          heroPortrait,
          {
            opacity: 0,
            scale: 0.9,
            duration: contactConfig.motion.portraitDuration,
            clearProps: "transform,opacity",
          },
          0.18
        );
      }

      if (heroSupporting) {
        tl.from(
          heroSupporting,
          {
            opacity: 0,
            y: 16,
            duration: contactConfig.motion.supportingDuration,
            clearProps: "transform,opacity",
          },
          0.26
        );
      }

      if (heroAside) {
        tl.from(
          heroAside,
          {
            opacity: 0,
            y: 14,
            duration: 0.65,
            clearProps: "transform,opacity",
          },
          0.32
        );
      }

      // First divider (below hero) scales in cleanly with the entrance
      if (dividers[0]) {
        tl.from(
          dividers[0],
          {
            scaleX: 0,
            duration: contactConfig.motion.dividerDuration,
            clearProps: "transform",
          },
          0.28
        );
      }

      // Controlled stagger for form rows — strictly clears transform so focused inputs stay rock-solid
      if (formRows.length > 0) {
        tl.from(
          formRows,
          {
            opacity: 0,
            y: isSimplified ? 10 : 18,
            duration: isSimplified ? 0.5 : contactConfig.motion.rowDuration,
            stagger: contactConfig.motion.rowStagger,
            clearProps: "transform,opacity",
          },
          0.34
        );
      }

      if (detailsPanel) {
        tl.from(
          detailsPanel,
          {
            opacity: 0,
            y: 18,
            duration: contactConfig.motion.detailsDuration,
            clearProps: "transform,opacity",
          },
          0.4
        );
      }

      // Scroll-triggered reveal for lower submit hairline rule on desktop
      if (!isSimplified && dividers.length > 1) {
        for (let i = 1; i < dividers.length; i++) {
          const rule = dividers[i];
          if (!rule) continue;
          gsap.from(rule, {
            scaleX: 0,
            duration: contactConfig.motion.dividerDuration,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: rule,
              start: "top 92%",
              once: true,
            },
          });
        }
      }
    },
    {
      scope: rootRef,
      dependencies: [shouldAnimate, motionProfile, isTransitionBusy],
      revertOnUpdate: true,
    }
  );

  return (
    <div
      ref={rootRef}
      data-surface="dark"
      data-header-theme="dark"
      data-contact-page=""
      className="ct-page"
    >
      <ContactHero portrait={data.portrait} details={data.details} />

      <section aria-label="Contact inquiry and details" className="ct-main">
        <div className="ct-container">
          <div className="ct-main-grid">
            <ContactForm
              serviceOptions={data.serviceOptions}
              budgetOptions={data.budgetOptions}
              timelineOptions={data.timelineOptions}
              employmentTypes={data.employmentTypes}
              workArrangements={data.workArrangements}
              collaborationTypes={data.collaborationTypes}
              initialSelection={data.initialSelection}
              verifiedEmail={data.details.email}
              deliveryConfigured={data.deliveryConfigured}
            />

            <ContactDetails details={data.details} socials={data.socials} />
          </div>
        </div>
      </section>
    </div>
  );
}
