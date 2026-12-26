"use client";

import { useRef } from "react";
import Image from "next/image";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TextReveal } from "@/components/animations";
import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { StatusIndicator } from "@/components/shared/StatusIndicator";
import { TransitionLink } from "@/components/transitions";
import { ArrowDownLeft, ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { personalIdentityConfig, personalMotionConfig } from "@/config/personal";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";
import type { ContactPortraitData } from "@/types/contact";
import type { AboutConclusionPropsData } from "@/types/personal";
import { cn } from "@/lib/utils";

export interface AboutConclusionProps {
  conclusion: AboutConclusionPropsData;
  portrait?: ContactPortraitData | null;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Shallow curved SVG boundary smoothly linking the preceding light (`#FFFFFF`) or
 * off-white (`#F1F1F1`) section into the dark Charcoal (`#1C1D20`) conclusion
 * (Prompt 25 Section 57). Gently flattens on desktop scroll; static curve under
 * reduced motion; hidden from assistive technology; 1px seam overlap protection.
 */
export function AboutConclusionCurve({
  precedingSurface = "light",
  disableMotion = false,
}: {
  precedingSurface?: "light" | "off-white";
  disableMotion?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  useGSAP(
    () => {
      const wrap = wrapRef.current;
      const path = pathRef.current;
      if (!wrap || !path || effectiveReduced || motionProfile === "simplified") {
        return;
      }

      ensureGsapRegistered();

      // Gently flatten the shallow downward belly as the dark conclusion enters the viewport
      const state = { depth: 92 };
      const updatePath = () => {
        const d = state.depth.toFixed(1);
        path.setAttribute("d", `M0,0 L1440,0 L1440,8 Q720,${d} 0,8 Z`);
      };
      updatePath();

      gsap.to(state, {
        depth: 18,
        ease: "none",
        onUpdate: updatePath,
        scrollTrigger: {
          trigger: wrap,
          start: "top 95%",
          end: "bottom 25%",
          scrub: 0.7,
        },
      });
    },
    { scope: wrapRef, dependencies: [effectiveReduced, motionProfile], revertOnUpdate: true }
  );

  const fillColor =
    precedingSurface === "off-white" ? "var(--color-off-white)" : "var(--color-white)";

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      data-about-conclusion-curve=""
      className="pi-conclusion-curve-wrap"
    >
      <svg
        viewBox="0 0 1440 104"
        preserveAspectRatio="none"
        className="pi-conclusion-curve-svg"
        focusable="false"
      >
        <path ref={pathRef} d="M0,0 L1440,0 L1440,8 Q720,92 0,8 Z" fill={fillColor} />
      </svg>
    </div>
  );
}

/**
 * Isolated scroll-parallax wrapper around the reused `CircularMagneticButton`
 * so scroll travel (`y`) never collides with magnetic (`x/y`) or dome fill (`yPercent`)
 * transforms (Prompt 25 Sections 58–59).
 */
export function AboutContactButton({
  label,
  href,
  transitionTitle,
  disableMotion = false,
  disableTransition = false,
}: {
  label: string;
  href: string;
  transitionTitle: string;
  disableMotion?: boolean;
  disableTransition?: boolean;
}) {
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const allowParallax =
    personalIdentityConfig.conclusion.buttonParallaxEnabled &&
    !effectiveReduced &&
    motionProfile === "full";

  useGSAP(
    () => {
      const el = parallaxRef.current;
      if (!el || !allowParallax) return;

      ensureGsapRegistered();
      const travel = personalMotionConfig.conclusionButtonParallaxPx;

      gsap.fromTo(
        el,
        { y: travel * 0.5 },
        {
          y: -travel * 0.5,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 92%",
            end: "bottom 15%",
            scrub: 0.75,
          },
        }
      );
    },
    { scope: parallaxRef, dependencies: [allowParallax], revertOnUpdate: true }
  );

  return (
    <div ref={parallaxRef} className="pi-conclusion-btn-parallax" data-about-contact-button="">
      <CircularMagneticButton
        href={href}
        variant="blue"
        size="lg"
        transitionTitle={transitionTitle}
        disableMotion={effectiveReduced}
        disableTransition={disableTransition}
      >
        {label}
      </CircularMagneticButton>
    </div>
  );
}

/**
 * Cinematic Dark Charcoal (`#1C1D20`) About Page Conclusion with curved entry transition,
 * oversized closing headline, centralized availability indicator, overlapping Electric Blue
 * magnetic CTA, and verified related page navigation (Prompt 25 Sections 55–62).
 */
export function AboutConclusion({
  conclusion,
  portrait,
  sectionId = "connect",
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: AboutConclusionProps) {
  const headingId = `${sectionId}-heading`;

  return (
    <section
      id={sectionId}
      data-surface="dark"
      data-about-surface-band="dark"
      data-about-conclusion=""
      aria-labelledby={headingId}
      className={cn("pi-conclusion-section", className)}
    >
      {conclusion.curveEnabled ? (
        <AboutConclusionCurve
          precedingSurface={conclusion.precedingSurface}
          disableMotion={disableMotion}
        />
      ) : null}

      <div className="about-container pi-conclusion-body">
        <div className="pi-conclusion-top">
          <div className="pi-conclusion-headline-wrap">
            <p className="pi-eyebrow pi-eyebrow--dark">{conclusion.sectionLabel}</p>
            <div className="srv-contact-headline-cluster">
              {portrait ? (
                <div className="srv-contact-portrait" aria-hidden="true">
                  <Image
                    src={portrait.src}
                    alt=""
                    fill
                    sizes="(max-width: 767px) 56px, 92px"
                    placeholder={portrait.blurDataURL ? "blur" : undefined}
                    blurDataURL={portrait.blurDataURL}
                    className="object-cover object-top"
                  />
                </div>
              ) : null}
              <div id={headingId}>
                <TextReveal
                  as={headingAs}
                  className="pi-conclusion-headline"
                  duration={personalMotionConfig.conclusionHeadlineDuration}
                  stagger={0.09}
                  start="top 85%"
                  disabled={disableMotion}
                >
                  {conclusion.headline}
                </TextReveal>
              </div>
            </div>
            <p className="pi-conclusion-supporting">{conclusion.supportingStatement}</p>

            {conclusion.availabilityStatus !== "hidden" ? (
              <div className="mt-6">
                <StatusIndicator
                  status={conclusion.availabilityStatus}
                  label={conclusion.availabilityLabel}
                  pulse={!disableMotion}
                  paused={disableMotion}
                  tone="hero"
                />
              </div>
            ) : null}
          </div>

          <div className="pi-conclusion-dir-arrow" aria-hidden="true">
            <ArrowDownLeft className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
          </div>
        </div>

        {/* Hairline rule intersected cleanly by the Electric Blue CircularMagneticButton */}
        <div className="pi-conclusion-rule-row">
          <div className="pi-conclusion-rule" aria-hidden="true" />
          <div className="pi-conclusion-cta-slot">
            <AboutContactButton
              label={conclusion.contactLabel}
              href={conclusion.contactHref}
              transitionTitle={conclusion.contactTransitionTitle}
              disableMotion={disableMotion}
              disableTransition={disableTransition}
            />
          </div>
        </div>

        {conclusion.relatedLinks.length > 0 ? (
          <nav aria-label="Related portfolio pages" className="pi-related-nav">
            <p className="pi-eyebrow pi-eyebrow--dark mb-5">Continue exploring</p>
            <ul role="list" className="pi-related-grid">
              {conclusion.relatedLinks.map((dest) => (
                <li key={dest.id} className="pi-related-item">
                  <TransitionLink
                    href={dest.href}
                    transitionTitle={dest.transitionTitle}
                    disableTransition={disableTransition}
                    className="pi-related-link group/rel"
                  >
                    <span className="pi-related-link-head">
                      <span className="pi-related-link-label ds-link-underline">{dest.label}</span>
                      <ArrowUpRight
                        className="pi-related-link-arrow h-4 w-4 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="pi-related-link-desc">{dest.description}</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </div>
    </section>
  );
}
