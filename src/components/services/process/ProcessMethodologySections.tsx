"use client";

import { Reveal } from "@/components/animations";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { processConfig, processMotionConfig } from "@/config/process";
import type {
  PublishedCollaborationPrinciple,
  PublishedEngineeringPrinciple,
  PublishedProcessProjectEvidence,
} from "@/types/process";

/**
 * 40:60 Editorial Engineering Methodology Section (`BEHIND THE BUILD`, Prompt 29 Sections 62–63).
 */
export function EngineeringMethodology({
  principles,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
}: {
  principles: readonly PublishedEngineeringPrinciple[];
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (principles.length === 0) return null;

  const Heading = headingAs;
  const ItemHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      data-surface="light"
      data-engineering-methodology=""
      aria-labelledby="proc-engineering-heading"
      className="proc-method-section"
    >
      <div className="about-container">
        <div className="proc-method-grid">
          <div className="proc-method-left">
            <p className="srv-eyebrow">{processConfig.engineeringMethodology.eyebrow}</p>
            <Heading id="proc-engineering-heading" className="srv-section-heading">
              {processConfig.engineeringMethodology.headline}
            </Heading>
          </div>

          <ol role="list" className="proc-principle-list">
            {principles.map((item) => (
              <li key={item.id} className="proc-principle-row">
                <Reveal
                  disabled={effectiveReduced}
                  distance={18}
                  duration={processMotionConfig.principleRevealDuration}
                >
                  <div className="proc-principle-inner">
                    <span className="proc-principle-num" aria-hidden="true">
                      {item.formattedNumber}
                    </span>
                    <div className="proc-principle-copy">
                      <ItemHeading className="proc-principle-title">{item.title}</ItemHeading>
                      <p className="proc-principle-desc">{item.description}</p>
                      {item.relatedProjects.length > 0 ? (
                        <div className="proc-principle-refs">
                          {item.relatedProjects.map((proj) => (
                            <TransitionLink
                              key={proj.id}
                              href={proj.href}
                              transitionTitle={proj.title}
                              disableTransition={disableTransition}
                              className="srv-inline-skills-link"
                            >
                              <span>Applied in {proj.title}</span>
                              <ArrowUpRight
                                className="h-3.5 w-3.5 shrink-0"
                                strokeWidth={ICON_STROKE_WIDTH}
                                aria-hidden="true"
                              />
                            </TransitionLink>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/**
 * 30:70 Pure White Editorial Collaboration Principles Section (Prompt 29 Sections 64–66).
 */
export function CollaborationPrinciples({
  principles,
  headingAs = "h2",
  disableMotion = false,
}: {
  principles: readonly PublishedCollaborationPrinciple[];
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
}) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (principles.length === 0) return null;

  const Heading = headingAs;
  const ItemHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      data-surface="light"
      data-collaboration-principles=""
      aria-labelledby="proc-collab-heading"
      className="proc-collab-section"
    >
      <div className="about-container">
        <div className="proc-collab-grid">
          <div className="proc-collab-left">
            <p className="srv-eyebrow">{processConfig.collaboration.eyebrow}</p>
            <Heading id="proc-collab-heading" className="proc-collab-heading">
              {processConfig.collaboration.headline}
            </Heading>
          </div>

          <ol role="list" className="proc-principle-list">
            {principles.map((item) => (
              <li key={item.id} className="proc-principle-row">
                <Reveal
                  disabled={effectiveReduced}
                  distance={18}
                  duration={processMotionConfig.principleRevealDuration}
                >
                  <div className="proc-principle-inner">
                    <span className="proc-principle-num" aria-hidden="true">
                      {item.formattedNumber}
                    </span>
                    <div className="proc-principle-copy">
                      <ItemHeading className="proc-principle-title">{item.title}</ItemHeading>
                      <p className="proc-principle-desc">{item.description}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/**
 * Verified Process-to-Project Evidence Showcase (Prompt 29 Sections 67–68).
 * Omitted cleanly when zero verified project evidence records exist.
 */
export function ProcessProjectEvidence({
  evidence,
  headingAs = "h2",
  disableTransition = false,
}: {
  evidence: readonly PublishedProcessProjectEvidence[];
  headingAs?: "h2" | "h3";
  disableTransition?: boolean;
}) {
  if (evidence.length === 0) return null;

  const Heading = headingAs;
  const CardHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <section
      data-surface="light"
      data-process-project-evidence=""
      aria-labelledby="proc-evidence-heading"
      className="proc-evidence-section"
    >
      <div className="about-container">
        <div className="proc-evidence-head">
          <p className="srv-eyebrow">{processConfig.projectEvidenceCopy.eyebrow}</p>
          <Heading id="proc-evidence-heading" className="srv-section-heading">
            {processConfig.projectEvidenceCopy.headline}
          </Heading>
        </div>

        <ul role="list" className="proc-evidence-grid">
          {evidence.map((item) => (
            <li key={item.id} className="proc-evidence-card">
              <div className="proc-evidence-top">
                <span className="proc-evidence-stage">{item.stageLabel}</span>
                <span className="proc-evidence-cat">{item.project.category}</span>
              </div>
              <CardHeading className="proc-evidence-title">{item.project.title}</CardHeading>
              <p className="proc-evidence-copy">{item.explanation}</p>
              <TransitionLink
                href={item.project.href}
                transitionTitle={item.project.title}
                disableTransition={disableTransition}
                className="srv-inline-skills-link proc-evidence-link"
              >
                <span>Read case study</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
