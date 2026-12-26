import { Container } from "@/components/layout/Container";
import { credentialsConfig } from "@/config/credentials";
import type { PublishedLearningRecord, PublishedMilestone } from "@/types/achievement";

export interface MilestoneShowcaseProps {
  milestones: readonly PublishedMilestone[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
}

/**
 * Editorial Chronological Milestone List (Prompt 24 Sections 71–73).
 * Deliberately lightweight (no competing full-page timeline or scroll-jacking).
 */
export function MilestoneShowcase({
  milestones,
  sectionId = "milestones",
  headingAs = "h2",
}: MilestoneShowcaseProps) {
  if (!credentialsConfig.milestones.enabled || milestones.length === 0) return null;
  const Heading = headingAs;

  return (
    <section
      id={sectionId}
      data-milestones-section=""
      className="milestones-section"
      aria-labelledby={`${sectionId}-heading`}
    >
      <Container>
        <div className="cred-section-header">
          <div className="cred-section-header-copy">
            <p className="cred-eyebrow">{credentialsConfig.milestones.eyebrow}</p>
            <Heading id={`${sectionId}-heading`} className="cred-section-heading">
              {credentialsConfig.milestones.headline}
            </Heading>
          </div>
        </div>

        <ol role="list" className="milestones-list">
          {milestones.map((ms) => (
            <li key={ms.id} className="milestone-row">
              <div className="milestone-year-col">
                <span className="milestone-dot" aria-hidden="true" />
                <time dateTime={ms.date} className="milestone-year">
                  {ms.year}
                </time>
                <span className="milestone-date-label">{ms.dateLabel}</span>
              </div>
              <div className="milestone-body">
                <h3 className="milestone-title">{ms.title}</h3>
                <p className="milestone-desc">{ms.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

export interface LearningSectionProps {
  records: readonly PublishedLearningRecord[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
}

/**
 * Optional Continuous Learning Section (Prompt 24 Section 74).
 * Explicitly separates currently-learning topics from certified expertise.
 */
export function LearningSection({
  records,
  sectionId = "learning",
  headingAs = "h2",
}: LearningSectionProps) {
  if (!credentialsConfig.learning.enabled || records.length === 0) return null;
  const Heading = headingAs;

  return (
    <section
      id={sectionId}
      data-learning-section=""
      className="learning-section"
      aria-labelledby={`${sectionId}-heading`}
    >
      <Container>
        <div className="cred-section-header">
          <div className="cred-section-header-copy">
            <p className="cred-eyebrow">{credentialsConfig.learning.eyebrow}</p>
            <Heading id={`${sectionId}-heading`} className="cred-section-heading">
              {credentialsConfig.learning.headline}
            </Heading>
          </div>
          <p className="cred-section-supporting">
            {credentialsConfig.learning.supportingStatement}
          </p>
        </div>

        <ul role="list" className="learning-grid">
          {records.map((item) => (
            <li key={item.id} className="learning-item">
              <div className="learning-item-top">
                <span className="cred-eyebrow">{item.topicArea}</span>
                <span className="learning-status-tag">{item.statusLabel}</span>
              </div>
              <h3 className="learning-title">{item.title}</h3>
              {item.provider && <p className="learning-provider">{item.provider}</p>}
              {item.description && <p className="learning-desc">{item.description}</p>}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
