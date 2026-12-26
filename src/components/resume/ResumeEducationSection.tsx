import type { EducationEntry } from "@/types/resume";

export interface ResumeEducationSectionProps {
  education: readonly EducationEntry[];
}

/**
 * Academic Education section (`#education`, Section 11).
 *
 * - Consumes strictly verified records from `getPublishedEducationRecords`.
 * - Displays institution, degree, specialization, period, and current status.
 * - Never invents grades, GPA, coursework, or honors.
 */
export function ResumeEducationSection({ education }: ResumeEducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <section
      id="education"
      tabIndex={-1}
      aria-labelledby="resume-education-heading"
      data-resume-section="education"
      className="res-section"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Academic Foundation</p>
          <h2 id="resume-education-heading" className="res-section-title">
            Education
          </h2>
        </div>

        <ol role="list" className="res-edu-list">
          {education.map((record) => (
            <li key={record.id} data-resume-reveal="" className="res-edu-row">
              <div className="res-edu-dates">
                <p className="res-edu-period">{record.periodDisplay}</p>
                {record.statusLabel ? <span className="res-tag">{record.statusLabel}</span> : null}
              </div>

              <div className="res-edu-body">
                <h3 className="res-edu-degree">{record.qualification}</h3>
                <p className="res-edu-institution">
                  {record.institution.name}
                  {record.location ? ` · ${record.location}` : ""}
                </p>

                {record.fieldOfStudy &&
                !record.qualification.toLowerCase().includes(record.fieldOfStudy.toLowerCase()) ? (
                  <p className="res-edu-detail">Specialization: {record.fieldOfStudy}</p>
                ) : null}

                {record.gradeDisplay ? (
                  <p className="res-edu-detail">Academic Standing: {record.gradeDisplay}</p>
                ) : null}

                {record.description ? (
                  <p className="res-edu-detail mt-2">{record.description}</p>
                ) : null}

                {record.relevantCoursework.length > 0 ? (
                  <div className="mt-3">
                    <p className="res-sublabel mb-2">Relevant Coursework</p>
                    <ul role="list" className="res-pill-list">
                      {record.relevantCoursework.map((course) => (
                        <li key={course} className="res-tech-pill">
                          {course}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {record.academicHighlights.length > 0 ? (
                  <ul className="res-bullets mt-3">
                    {record.academicHighlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                ) : null}

                {record.academicAchievements.length > 0 ? (
                  <ul className="res-bullets mt-3">
                    {record.academicAchievements.map((achievement) => (
                      <li key={achievement.id}>
                        {achievement.title}
                        {achievement.issuer ? ` — ${achievement.issuer}` : ""}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
