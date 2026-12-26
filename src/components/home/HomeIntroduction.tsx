"use client";

import { useRef } from "react";
import { homepageIntroductionConfig } from "@/config/homepage";
import { useIntroductionAnimation } from "@/hooks";
import { cn } from "@/lib/utils";
import { IntroductionActions } from "./IntroductionActions";
import { IntroductionDescription } from "./IntroductionDescription";
import { IntroductionStatement } from "./IntroductionStatement";

export interface HomeIntroductionProps {
  /** DOM section id (defaults to "introduction" on homepage; omit or override in playground) */
  id?: string;
  /** Accessible heading tag ("h2" on homepage after hero h1; "h3" inside nested playgrounds) */
  headingAs?: "h2" | "h3";
  statement?: string;
  description?: string;
  sectionLabel?: string;
  showSectionLabel?: boolean;
  actionLabel?: string;
  actionAriaLabel?: string;
  actionHref?: string;
  /** Disable animations cleanly (e.g. reduced-motion playground showcase) */
  disableMotion?: boolean;
  /** Disable only button scroll parallax (e.g. framed responsive previews) */
  disableParallax?: boolean;
  /** Play reveal immediately on mount/replay (used by playground controls) */
  playImmediately?: boolean;
  /** Increment to replay coordinated reveal timeline cleanly */
  replayKey?: number;
  /** Disable page transition wrapper on button link (used in preview cards) */
  disableTransition?: boolean;
  onActionClick?: () => void;
  className?: string;
}

/**
 * Homepage Section 03 — Editorial Personal Introduction (Prompt 14).
 *
 * Flows directly beneath the neutral-grey `#999D9E` fullscreen hero onto a crisp
 * Pure White `#FFFFFF` surface with generous whitespace, asymmetric two-column desktop
 * rhythm, responsive GSAP SplitText masked line reveals, coordinated supporting paragraph
 * entrance, and an offset circular magnetic `About me` CTA navigating to `/about`.
 */
export function HomeIntroduction({
  id = "introduction",
  headingAs = "h2",
  statement = homepageIntroductionConfig.statement,
  description = homepageIntroductionConfig.description,
  sectionLabel = homepageIntroductionConfig.sectionLabel,
  showSectionLabel = homepageIntroductionConfig.showSectionLabel,
  actionLabel = homepageIntroductionConfig.actionLabel,
  actionAriaLabel = homepageIntroductionConfig.actionAriaLabel,
  actionHref = homepageIntroductionConfig.actionHref,
  disableMotion = false,
  disableParallax = false,
  playImmediately = false,
  replayKey = 0,
  disableTransition = false,
  onActionClick,
  className,
}: HomeIntroductionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const statementRef = useRef<HTMLHeadingElement | null>(null);
  const descriptionRef = useRef<HTMLParagraphElement | null>(null);
  const parallaxRef = useRef<HTMLDivElement | null>(null);
  const actionRevealRef = useRef<HTMLDivElement | null>(null);

  const headingId = id ? `${id}-statement` : undefined;

  const { lineCount, isRevealed, isParallaxActive, isReducedMotion } = useIntroductionAnimation({
    sectionRef,
    statementRef,
    descriptionRef,
    parallaxRef,
    actionRevealRef,
    disabled: disableMotion,
    disableParallax,
    playImmediately,
    replayKey,
  });

  return (
    <section
      ref={sectionRef}
      id={id}
      data-surface="light"
      data-home-introduction=""
      data-intro-revealed={isRevealed ? "true" : "false"}
      data-intro-lines={lineCount > 0 ? String(lineCount) : undefined}
      data-intro-reduced-motion={isReducedMotion ? "true" : "false"}
      aria-labelledby={headingId}
      className={cn("intro-section", className)}
    >
      <div className="intro-container">
        <div className="intro-layout">
          <IntroductionStatement
            ref={statementRef}
            id={headingId}
            as={headingAs}
            statement={statement}
            sectionLabel={sectionLabel}
            showSectionLabel={showSectionLabel}
          />

          <div className="intro-aside">
            <IntroductionDescription ref={descriptionRef} description={description} />

            <IntroductionActions
              parallaxRef={parallaxRef}
              revealRef={actionRevealRef}
              label={actionLabel}
              ariaLabel={actionAriaLabel}
              href={actionHref}
              isParallaxActive={isParallaxActive}
              disableMotion={disableMotion}
              disableTransition={disableTransition}
              onActionClick={onActionClick}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
