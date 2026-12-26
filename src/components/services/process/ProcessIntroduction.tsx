"use client";

import { Reveal, TextReveal } from "@/components/animations";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ArrowDownRight } from "@/components/ui/Icons";
import { processConfig, processMotionConfig } from "@/config/process";
import { scrollToAnchor } from "@/lib/animations";

export interface ProcessIntroductionProps {
  sectionId?: string;
  targetAnchorId?: string;
  headingAs?: "h2" | "h3";
  eyebrow?: string;
  headline?: string;
  supportingCopy?: string;
  disableMotion?: boolean;
}

/**
 * Pure White Editorial Methodology Introduction (`HOW I WORK`, Prompt 29 Sections 13–17).
 * Uses `<h2>` by default inside `/services` to preserve a single semantic `<h1>`.
 */
export function ProcessIntroduction({
  sectionId = processConfig.sectionAnchor,
  targetAnchorId = "process-workflow",
  headingAs = "h2",
  eyebrow = processConfig.introduction.eyebrow,
  headline = processConfig.introduction.headline,
  supportingCopy = processConfig.introduction.supportingCopy,
  disableMotion = false,
}: ProcessIntroductionProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const headingId = `${sectionId}-heading`;

  const handleJump = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    scrollToAnchor(`#${targetAnchorId}`, {
      updateHash: false,
      headerOffset: 80,
      immediate: effectiveReduced,
    });
  };

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-process-introduction=""
      aria-labelledby={headingId}
      className="proc-intro-section"
    >
      <div className="about-container">
        <p className="srv-eyebrow">{eyebrow}</p>

        <div id={headingId} className="proc-intro-heading-wrap">
          <TextReveal
            as={headingAs}
            className="proc-intro-heading"
            duration={processMotionConfig.introductionHeadingDuration}
            stagger={processMotionConfig.introductionHeadingStagger}
            start="top 82%"
            disabled={effectiveReduced}
          >
            {headline}
          </TextReveal>
        </div>

        <div className="proc-intro-bottom">
          <a
            href={`#${targetAnchorId}`}
            onClick={handleJump}
            aria-label={processConfig.introduction.arrowLabel}
            className="srv-hero-arrow-link"
          >
            <ArrowDownRight className="srv-hero-arrow-icon" strokeWidth={1.35} aria-hidden="true" />
          </a>

          <Reveal
            disabled={effectiveReduced}
            distance={20}
            duration={processMotionConfig.introductionDescriptionDuration}
            delay={0.1}
          >
            <p className="proc-intro-copy">{supportingCopy}</p>
          </Reveal>
        </div>

        <div className="proc-intro-rule" aria-hidden="true" />
      </div>
    </section>
  );
}
