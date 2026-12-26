import type { ResumeSkillsOverview, ResumeViewMode } from "@/types/resume";

export interface ResumeSkillsSectionProps {
  skills: ResumeSkillsOverview;
  mode: ResumeViewMode;
}

/**
 * Technical Skills section (`#skills`, Section 09).
 *
 * - Reuses the centralized skills registry (`getPublishedSkillsData`).
 * - Displays technology names as crisp readable text without fake percentages,
 *   arbitrary scores, or decorative progress bars.
 * - Falls back truthfully to verified core engineering domains while individual
 *   tool confirmations remain pending in `src/data/technologies.ts`.
 */
export function ResumeSkillsSection({ skills, mode }: ResumeSkillsSectionProps) {
  if (skills.categories.length === 0) return null;

  const isRecruiter = mode === "recruiter";

  return (
    <section
      id="skills"
      tabIndex={-1}
      aria-labelledby="resume-skills-heading"
      data-resume-section="skills"
      className="res-section"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Capabilities</p>
          <h2 id="resume-skills-heading" className="res-section-title">
            {skills.mode === "verified-technologies" ? "Technical Skills" : "Technical Scope"}
          </h2>
        </div>

        <div
          data-single-group={skills.categories.length === 1 ? "true" : undefined}
          className={isRecruiter ? "res-skills-grid res-skills-grid--compact" : "res-skills-grid"}
        >
          {skills.categories.map((category) => (
            <div key={category.id} data-resume-reveal="" className="res-skill-group">
              <div className="res-skill-group-head">
                <span className="res-skill-index" aria-hidden="true">
                  {category.index}
                </span>
                <div>
                  <h3 className="res-skill-group-title">{category.label}</h3>
                  {category.description && !isRecruiter ? (
                    <p className="res-skill-group-desc">{category.description}</p>
                  ) : null}
                </div>
              </div>

              <ul role="list" className="res-pill-list">
                {category.items.map((item) => (
                  <li
                    key={item.id}
                    className={
                      item.isPrimary ? "res-tech-pill res-tech-pill--primary" : "res-tech-pill"
                    }
                  >
                    {item.shortMark ? (
                      <span className="res-tech-mark" aria-hidden="true">
                        {item.shortMark}
                      </span>
                    ) : null}
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {skills.note ? (
          <p className="res-section-footnote" data-resume-reveal="">
            {skills.note}
          </p>
        ) : null}
      </div>
    </section>
  );
}
