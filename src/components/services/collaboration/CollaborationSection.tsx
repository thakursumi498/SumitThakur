"use client";

import { Reveal } from "@/components/animations";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { collaborationConfig, collaborationMotionConfig } from "@/config/collaboration";
import type { PublishedCollaborationSectionData } from "@/types/collaboration";

export interface CollaborationSectionProps {
  data: PublishedCollaborationSectionData;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  disableMotion?: boolean;
  disableTransition?: boolean;
}

/**
 * Editorial Collaboration Opportunities, Engagement Models & Project Suitability
 * (Prompt 30 Sections 40–45).
 *
 * Strictly returns `null` when zero collaboration records are owner-approved.
 */
export function CollaborationSection({
  data,
  sectionId = collaborationConfig.sectionAnchor,
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
}: CollaborationSectionProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  if (!data.hasPublishedContent) return null;

  const Heading = headingAs;
  const RowHeading = headingAs === "h2" ? "h3" : "h4";

  return (
    <div data-collaboration-root="">
      {/* 01. Collaboration Opportunities (8% / 42% / 40% / 10% Editorial Numbered Rows) */}
      {data.opportunities.length > 0 ? (
        <section
          id={sectionId}
          data-surface="light"
          data-collaboration-opportunities=""
          aria-labelledby={`${sectionId}-heading`}
          className="collab-section"
        >
          <div className="about-container">
            <div className="collab-header">
              <div>
                <p className="srv-eyebrow">{collaborationConfig.opportunities.eyebrow}</p>
                <Heading id={`${sectionId}-heading`} className="srv-section-heading">
                  {collaborationConfig.opportunities.headline}
                </Heading>
              </div>
              <p className="collab-header-copy">
                {collaborationConfig.opportunities.supportingCopy}
              </p>
            </div>

            <ol role="list" className="collab-list">
              {data.opportunities.map((opp, idx) => (
                <li key={opp.id} className="collab-row">
                  <Reveal
                    disabled={effectiveReduced}
                    distance={18}
                    duration={collaborationMotionConfig.collaborationRowDuration}
                    delay={idx * collaborationMotionConfig.collaborationRowStagger}
                  >
                    <div className="collab-row-grid">
                      <span className="collab-row-num" aria-hidden="true">
                        {opp.formattedNumber}
                      </span>

                      <div className="collab-row-title-col">
                        <RowHeading className="collab-row-title">{opp.title}</RowHeading>
                        {opp.engagementType ? (
                          <p className="collab-row-type">{opp.engagementType}</p>
                        ) : null}
                      </div>

                      <div className="collab-row-desc-col">
                        <p className="collab-row-summary">{opp.summary}</p>
                        <p className="collab-row-desc">{opp.description}</p>
                        {opp.suitableFor.length > 0 ? (
                          <p className="collab-row-suitable">
                            <span className="collab-row-suitable-label">Well suited for: </span>
                            {opp.suitableFor.join(" · ")}
                          </p>
                        ) : null}
                      </div>

                      <div className="collab-row-action-col">
                        <TransitionLink
                          href={opp.contactHref}
                          transitionTitle="Contact"
                          disableTransition={disableTransition}
                          className="collab-inquiry-link"
                        >
                          <span>{opp.ctaLabel}</span>
                          <ArrowUpRight
                            className="collab-inquiry-arrow h-4 w-4 shrink-0"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        </TransitionLink>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* 02. Optional Approved Engagement Models (Off-White #F1F1F1) */}
      {data.engagementModels.length > 0 ? (
        <section
          data-surface="light"
          data-engagement-models=""
          aria-labelledby="engagement-models-heading"
          className="collab-models-section"
        >
          <div className="about-container">
            <div className="proc-method-grid">
              <div>
                <p className="srv-eyebrow">{collaborationConfig.engagementModels.eyebrow}</p>
                <Heading id="engagement-models-heading" className="srv-section-heading">
                  {collaborationConfig.engagementModels.headline}
                </Heading>
              </div>

              <ol role="list" className="proc-principle-list">
                {data.engagementModels.map((model) => (
                  <li key={model.id} className="proc-principle-row">
                    <div className="proc-principle-inner">
                      <span className="proc-principle-num" aria-hidden="true">
                        {model.formattedNumber}
                      </span>
                      <div className="proc-principle-copy">
                        <RowHeading className="proc-principle-title">{model.title}</RowHeading>
                        <p className="collab-model-summary">{model.summary}</p>
                        <p className="proc-principle-desc">{model.description}</p>
                        <div className="proc-principle-refs">
                          <TransitionLink
                            href={model.contactHref}
                            transitionTitle="Contact"
                            disableTransition={disableTransition}
                            className="srv-inline-skills-link"
                          >
                            <span>Discuss this format</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 shrink-0"
                              strokeWidth={ICON_STROKE_WIDTH}
                              aria-hidden="true"
                            />
                          </TransitionLink>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}

      {/* 03. Optional Project Suitability Guidance */}
      {data.suitabilityItems.length > 0 ? (
        <section
          data-surface="light"
          data-project-suitability=""
          aria-labelledby="project-suitability-heading"
          className="collab-suitability-section"
        >
          <div className="about-container">
            <div className="proc-collab-grid">
              <div>
                <p className="srv-eyebrow">{collaborationConfig.suitability.eyebrow}</p>
                <Heading id="project-suitability-heading" className="proc-collab-heading">
                  {collaborationConfig.suitability.headline}
                </Heading>
              </div>

              <ol role="list" className="proc-principle-list">
                {data.suitabilityItems.map((item) => (
                  <li key={item.id} className="proc-principle-row">
                    <div className="proc-principle-inner">
                      <span className="proc-principle-num" aria-hidden="true">
                        {item.formattedNumber}
                      </span>
                      <div className="proc-principle-copy">
                        <RowHeading className="proc-principle-title">{item.title}</RowHeading>
                        <p className="proc-principle-desc">{item.description}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
