import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Container } from "@/components/layout/Container";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight } from "@/components/ui/Icons";
import { credentialsConfig } from "@/config/credentials";
import type { PublishedAward } from "@/types/achievement";

export interface AwardsSectionProps {
  awards: readonly PublishedAward[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
}

/**
 * Editorial Recognition & Awards Section (Prompt 24 Sections 65–69).
 *
 * 35% / 65% desktop asymmetrical split. Uses semantic anchors strictly when an
 * official evidence URL exists; non-linked rows remain cleanly non-interactive.
 * Returns null cleanly when 0 verified awards exist.
 */
export function AwardsSection({
  awards,
  sectionId = "recognition",
  headingAs = "h2",
}: AwardsSectionProps) {
  if (!credentialsConfig.awards.enabled || awards.length === 0) return null;
  const Heading = headingAs;

  return (
    <section
      id={sectionId}
      data-awards-section=""
      className="awards-section"
      aria-labelledby={`${sectionId}-heading`}
    >
      <Container>
        <div className="awards-layout">
          <div className="awards-header">
            <p className="cred-eyebrow">{credentialsConfig.awards.eyebrow}</p>
            <Heading id={`${sectionId}-heading`} className="cred-section-heading">
              {credentialsConfig.awards.headline}
            </Heading>
            <p className="awards-supporting">{credentialsConfig.awards.supportingStatement}</p>
          </div>

          <ol role="list" className="awards-list">
            {awards.map((award) => {
              const metaParts = [award.issuerName, award.eventName, award.awardTypeLabel].filter(
                Boolean
              );

              return (
                <li key={award.id} className="award-row">
                  <div className="award-row-year">
                    <time dateTime={award.awardDate}>{award.year}</time>
                    {award.placementLabel && (
                      <span className="award-placement">{award.placementLabel}</span>
                    )}
                  </div>

                  <div className="award-row-body">
                    {award.evidenceUrl ? (
                      <CursorTarget as="div" mode="external">
                        <a
                          href={award.evidenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="award-row-link"
                        >
                          <h3 className="award-row-title">{award.title}</h3>
                          <ArrowUpRight size={22} aria-hidden="true" className="award-row-arrow" />
                          <span className="sr-only"> — official record (opens in a new tab)</span>
                        </a>
                      </CursorTarget>
                    ) : (
                      <h3 className="award-row-title">{award.title}</h3>
                    )}

                    <p className="award-row-meta">{metaParts.join(" · ")}</p>
                    {award.description && <p className="award-row-desc">{award.description}</p>}
                    {(award.teamName || award.teamContribution) && (
                      <p className="award-row-team">
                        {award.teamName ? `Team: ${award.teamName}` : "Team recognition"}
                        {award.teamContribution ? ` — ${award.teamContribution}` : ""}
                      </p>
                    )}

                    {award.relatedProjects.length > 0 && (
                      <div className="award-row-projects">
                        {award.relatedProjects.map((proj) => (
                          <TransitionLink
                            key={proj.id}
                            href={proj.href}
                            transitionTitle={proj.title}
                            className="ds-link-underline award-project-ref"
                          >
                            Project: {proj.title}
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </TransitionLink>
                        ))}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}
