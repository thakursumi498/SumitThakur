import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { ExperienceEntry, ResumeViewMode } from "@/types/resume";

export interface ResumeExperienceSectionProps {
  experiences: readonly ExperienceEntry[];
  totalExperienceLabel: string | null;
  mode: ResumeViewMode;
}

/**
 * Professional Experience & Career Timeline section (`#experience`, Sections 07–08).
 *
 * - Consumes strictly verified records from the canonical Experience registry (`getProfessionalHistory`).
 * - Returns `null` when zero verified roles exist (never fabricates employers or dates).
 * - Displays editorial hairline timeline in Portfolio Mode and compact scannable list in Recruiter Mode.
 * - Clearly distinguishes employment types (`Full-time`, `Internship`, `Freelance`, `Contract`, etc.).
 */
export function ResumeExperienceSection({
  experiences,
  totalExperienceLabel,
  mode,
}: ResumeExperienceSectionProps) {
  if (experiences.length === 0) return null;

  const isRecruiter = mode === "recruiter";

  return (
    <section
      id="experience"
      tabIndex={-1}
      aria-labelledby="resume-experience-heading"
      data-resume-section="experience"
      className="res-section"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Career History</p>
          <div className="res-section-title-row">
            <h2 id="resume-experience-heading" className="res-section-title">
              Professional Experience
            </h2>
            {totalExperienceLabel ? (
              <span className="res-section-meta">{totalExperienceLabel}</span>
            ) : null}
          </div>
        </div>

        <ol
          role="list"
          className={isRecruiter ? "res-exp-list res-exp-list--compact" : "res-exp-timeline"}
        >
          {experiences.map((role) => (
            <li
              key={role.id}
              id={role.anchor}
              data-resume-reveal=""
              className={isRecruiter ? "res-exp-row" : "res-exp-timeline-item"}
            >
              <div className="res-exp-dates">
                <p className="res-exp-period">{role.dateRange}</p>
                {role.duration ? <p className="res-exp-duration">{role.duration}</p> : null}
                {role.employmentType ? (
                  <span className="res-tag res-tag--employment">{role.employmentType}</span>
                ) : null}
              </div>

              <div className="res-exp-body">
                <div className="res-exp-header">
                  <h3 className="res-exp-role">{role.roleTitle}</h3>
                  <div className="res-exp-org-line">
                    {role.companyWebsite ? (
                      <a
                        href={role.companyWebsite}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="res-exp-org res-inline-link"
                      >
                        <span>{role.companyName}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <span className="res-exp-org">{role.companyName}</span>
                    )}
                    {role.locationDisplay ? (
                      <span className="res-exp-place">· {role.locationDisplay}</span>
                    ) : null}
                  </div>
                </div>

                {role.summary ? <p className="res-exp-summary">{role.summary}</p> : null}

                {role.responsibilities.length > 0 ? (
                  <ul className="res-bullets">
                    {role.responsibilities.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                ) : null}

                {role.contributions.length > 0 ? (
                  <ul className="res-bullets">
                    {role.contributions.map((item, idx) => (
                      <li key={idx}>
                        <strong className="font-medium text-[var(--color-charcoal)]">
                          {item.title}:
                        </strong>{" "}
                        {item.summary}
                        {item.verifiedOutcome ? ` — ${item.verifiedOutcome}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {role.achievements.length > 0 ? (
                  <div className="res-exp-subblock">
                    <p className="res-sublabel">Verified Achievements</p>
                    <ul className="res-bullets">
                      {role.achievements.map((item, idx) => (
                        <li key={idx}>{item.text}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {role.technologies.length > 0 ? (
                  <ul role="list" aria-label="Technologies used" className="res-pill-list mt-3">
                    {role.technologies.map((tech) => (
                      <li key={tech} className="res-tech-pill">
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {role.relatedProjects.length > 0 ? (
                  <div className="res-exp-links" data-resume-no-print="">
                    <span className="res-sublabel">Related Case Studies:</span>
                    {role.relatedProjects.map((project) => (
                      <TransitionLink
                        key={project.slug}
                        href={project.href}
                        transitionTitle={project.title}
                        className="res-inline-link text-sm"
                      >
                        <span>{project.title}</span>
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
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
