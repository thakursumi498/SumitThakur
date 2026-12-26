"use client";

import { useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { ArrowDownLeft, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { footerConfig } from "@/config/footer";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";
import type { AvailabilityStatus } from "@/components/shared/StatusIndicator";
import type { FooterCtaSpec, FooterPortraitData } from "@/types/footer";
import { FooterAvailability } from "./FooterAvailability";
import { FooterPortrait } from "./FooterPortrait";

export interface FooterContactCTAProps {
  cta: FooterCtaSpec;
  showTopCurve: boolean;
  portrait: FooterPortraitData | null;
  availabilityStatus: AvailabilityStatus;
  availabilityLabel: string | null;
  showAvailability: boolean;
}

/**
 * Shallow curved SVG entry linking light `#FFFFFF` sections into the dark `#1C1D20`
 * cinematic footer (Phase 7.5 Section 20). Flattens gently on desktop scroll; static
 * under reduced motion; 1px seam protection.
 */
function FooterTopCurve({ disableMotion }: { disableMotion: boolean }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const { motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const path = pathRef.current;
      if (!wrap || !path || disableMotion || motionProfile !== "full") return;

      ensureGsapRegistered();

      const state = { depth: 86 };
      const update = () => {
        path.setAttribute("d", `M0,0 L1440,0 L1440,8 Q720,${state.depth.toFixed(1)} 0,8 Z`);
      };
      update();

      gsap.to(state, {
        depth: 16,
        ease: "none",
        onUpdate: update,
        scrollTrigger: {
          trigger: wrap,
          start: "top 96%",
          end: "bottom 28%",
          scrub: 0.7,
        },
      });
    },
    { scope: wrapRef, dependencies: [disableMotion, motionProfile], revertOnUpdate: true }
  );

  return (
    <div ref={wrapRef} aria-hidden="true" data-footer-curve="" className="gf-curve-wrap">
      <svg
        viewBox="0 0 1440 96"
        preserveAspectRatio="none"
        className="gf-curve-svg"
        focusable="false"
      >
        <path ref={pathRef} d="M0,0 L1440,0 L1440,8 Q720,86 0,8 Z" fill="var(--color-white)" />
      </svg>
    </div>
  );
}

/**
 * Signature Cinematic Contact CTA inside Global Footer (Phase 7.5 Sections 05–07, 19–20).
 *
 * Composes oversized editorial display typography, inline circular portrait,
 * directional arrow, hairline divider, and scroll-parallax-isolated Electric Blue
 * `CircularMagneticButton`.
 */
export function FooterContactCTA({
  cta,
  showTopCurve,
  portrait,
  availabilityStatus,
  availabilityLabel,
  showAvailability,
}: FooterContactCTAProps) {
  const buttonParallaxRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const disableMotion = isReducedMotion || motionProfile === "reduced";
  const allowParallax = !disableMotion && motionProfile === "full";

  useGSAP(
    () => {
      const el = buttonParallaxRef.current;
      if (!el || !allowParallax) return;

      ensureGsapRegistered();
      const travel = footerConfig.motion.buttonParallaxPx;

      gsap.fromTo(
        el,
        { y: travel * 0.5 },
        {
          y: -travel * 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 95%",
            end: "bottom 20%",
            scrub: 0.75,
          },
        }
      );
    },
    { scope: buttonParallaxRef, dependencies: [allowParallax], revertOnUpdate: true }
  );

  return (
    <div data-footer-cta="" className="gf-cta-band">
      {showTopCurve ? <FooterTopCurve disableMotion={disableMotion} /> : null}

      <div className="gf-container gf-cta-inner">
        <div className="gf-cta-top">
          <div className="gf-cta-copy">
            <p className="gf-eyebrow" data-gf-reveal="">
              {cta.eyebrow}
            </p>

            <h2 className="gf-cta-headline">
              <span className="gf-cta-line-row">
                {cta.showPortrait && portrait ? <FooterPortrait portrait={portrait} /> : null}
                <span className="gf-line-mask">
                  <span className="gf-line-inner" data-gf-headline-line="">
                    {cta.headlineLines[0]}
                  </span>
                </span>
              </span>
              <span className="gf-line-mask">
                <span className="gf-line-inner" data-gf-headline-line="">
                  {cta.headlineLines[1]}
                </span>
              </span>
            </h2>

            {cta.supportingText ? (
              <p className="gf-cta-supporting" data-gf-reveal="">
                {cta.supportingText}
              </p>
            ) : null}

            {showAvailability ? (
              <div className="mt-6" data-gf-reveal="">
                <FooterAvailability status={availabilityStatus} label={availabilityLabel} />
              </div>
            ) : null}
          </div>

          <span className="gf-cta-arrow" aria-hidden="true">
            <ArrowDownLeft className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
          </span>
        </div>

        <div className="gf-cta-rule-row">
          <div className="gf-divider" data-gf-divider="" aria-hidden="true" />
          <div ref={buttonParallaxRef} className="gf-cta-btn-slot" data-gf-button="">
            <CircularMagneticButton
              href={cta.buttonHref}
              variant="blue"
              size="lg"
              transitionTitle={cta.buttonTransitionTitle}
              disableMotion={disableMotion}
            >
              {cta.buttonLabel}
            </CircularMagneticButton>
          </div>
        </div>
      </div>
    </div>
  );
}
