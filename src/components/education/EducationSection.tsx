import Image from "next/image";
import { Reveal, TextReveal } from "@/components/animations";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Container } from "@/components/layout/Container";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight } from "@/components/ui/Icons";
import { credentialsConfig } from "@/config/credentials";
import type { PublishedEducationRecord } from "@/types/education";
import { EducationTimelineMotion } from "./EducationTimelineMotion";

function EducationInstitutionIdentity({
  institution,
}: {
  institution: PublishedEducationRecord["institution"];
}) {
  const { name, logo, website, location } = institution;
  return (
    <div className="edu-institution">
      {logo?.devSpecimen ? (
        // eslint-disable-next-line @next/next/no-img-element -- Development-only inline SVG fixture specimen
        <img
          className="edu-institution-logo"
          src={logo.src}
          width={logo.width}
          height={logo.height}
          alt={logo.alt}
        />
      ) : logo ? (
        <Image
          className="edu-institution-logo"
          src={logo.src}
          width={logo.width}
          height={logo.height}
          alt={logo.alt}
          sizes="72px"
        />
      ) : null}
      <div className="edu-institution-copy">
        {website ? (
          <CursorTarget as="span" mode="external">
            <a
              className="edu-institution-link ds-link-underline"
              href={website}
              target="_blank"
              rel="noopener noreferrer"
            >
              {name}
              <ArrowUpRight size={17} aria-hidden="true" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </CursorTarget>
        ) : (
          <p className="edu-institution-name">{name}</p>
        )}
        {location && <p className="edu-institution-location">{location}</p>}
      </div>
    </div>
  );
}

function EducationEntry({
  record,
  isTimeline,
  reduced,
}: {
  record: PublishedEducationRecord;
  isTimeline: boolean;
  reduced: boolean;
}) {
  const {
    anchor,
    periodDisplay,
    periodDateTime,
    statusLabel,
    qualification,
    qualificationTypeLabel,
    fieldOfStudy,
    specialization,
    department,
    campus,
    educationMode,
    description,
    gradeDisplay,
    academicHighlights,
    relevantCoursework,
    academicAchievements,
    relatedProjects,
    approvedExternalLinks,
    institution,
  } = record;

  const secondaryMeta = [qualificationTypeLabel, department, campus, educationMode]
    .filter(Boolean)
    .join(" · ");

  return (
    <article
      id={anchor}
      className={isTimeline ? "edu-entry edu-entry--timeline" : "edu-entry edu-entry--single"}
      aria-labelledby={`title-${anchor}`}
    >
      {isTimeline && <span className="edu-marker" aria-hidden="true" />}

      <div className="edu-meta-col">
        <p className="edu-period">
          {periodDateTime ? <time dateTime={periodDateTime}>{periodDisplay}</time> : periodDisplay}
        </p>
        {statusLabel && (
          <p className="edu-status">
            <span className="edu-status-dot" aria-hidden="true" />
            {statusLabel}
          </p>
        )}
        {gradeDisplay && <p className="edu-grade">{gradeDisplay}</p>}
      </div>

      <div className="edu-content-col">
        <Reveal preset="subtle-text" start="top 98%" duration={0.5} disabled={reduced}>
          <EducationInstitutionIdentity institution={institution} />
        </Reveal>

        <div id={`title-${anchor}`}>
          <TextReveal
            as="h3"
            className="edu-qualification"
            duration={0.82}
            stagger={0.08}
            start="top 98%"
            disabled={reduced}
          >
            {qualification}
          </TextReveal>
        </div>

        {fieldOfStudy && !qualification.toLowerCase().includes(fieldOfStudy.toLowerCase()) && (
          <p className="edu-field">{fieldOfStudy}</p>
        )}
        {specialization && !qualification.toLowerCase().includes(specialization.toLowerCase()) && (
          <p className="edu-field">Specialization: {specialization}</p>
        )}
        {secondaryMeta && <p className="edu-submeta">{secondaryMeta}</p>}
        {description && <p className="edu-description">{description}</p>}

        {relevantCoursework.length > 0 && (
          <div className="edu-subblock">
            <h4 className="cred-eyebrow">Relevant coursework</h4>
            <ul role="list" className="edu-coursework-list">
              {relevantCoursework.map((course) => (
                <li key={course}>{course}</li>
              ))}
            </ul>
          </div>
        )}

        {academicHighlights.length > 0 && (
          <div className="edu-subblock">
            <h4 className="cred-eyebrow">Academic highlights</h4>
            <ul className="edu-bullets">
              {academicHighlights.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {academicAchievements.length > 0 && (
          <div className="edu-subblock">
            <h4 className="cred-eyebrow">Academic recognition</h4>
            <ul className="edu-bullets">
              {academicAchievements.map((item) => (
                <li key={item.id}>
                  <strong>{item.title}</strong>
                  {item.issuer ? ` — ${item.issuer}` : ""}
                  {item.date ? ` (${item.date})` : ""}
                  {item.description ? <p className="edu-bullet-desc">{item.description}</p> : null}
                </li>
              ))}
            </ul>
          </div>
        )}

        {relatedProjects.length > 0 && (
          <div className="edu-subblock">
            <h4 className="cred-eyebrow">Academic projects</h4>
            <ul role="list" className="edu-projects-list">
              {relatedProjects.map((proj) => (
                <li key={proj.id}>
                  <CursorTarget mode="project" label="View">
                    <TransitionLink
                      href={proj.href}
                      transitionTitle={proj.title}
                      className="edu-project-link"
                    >
                      <span>{proj.title}</span>
                      <span className="edu-project-cat">{proj.category}</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </TransitionLink>
                  </CursorTarget>
                </li>
              ))}
            </ul>
          </div>
        )}

        {approvedExternalLinks.length > 0 && (
          <div className="edu-subblock edu-ext-links">
            {approvedExternalLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="ds-link-underline edu-ext-link"
              >
                {link.label}
                <ArrowUpRight size={15} aria-hidden="true" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

export interface EducationSectionProps {
  records: readonly PublishedEducationRecord[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  reduced?: boolean;
}

/**
 * Editorial Education Section (Prompt 24 Sections 12–23).
 *
 * Adapts automatically:
 * - 0 records: returns null (zero empty shells)
 * - 1 record: clean minimal editorial qualification layout (no unnecessary long vertical track)
 * - >= 2 records: vertical animated academic timeline with GPU scaleY progress beam
 */
export function EducationSection({
  records,
  sectionId = "education",
  headingAs = "h2",
  reduced = false,
}: EducationSectionProps) {
  if (!credentialsConfig.education.enabled || records.length === 0) return null;

  const Heading = headingAs;
  const useTimeline =
    credentialsConfig.education.timeline.enabled &&
    records.length >= credentialsConfig.education.timeline.minimumRecords;

  return (
    <section
      id={sectionId}
      data-education-section=""
      className="edu-section"
      aria-labelledby={`${sectionId}-heading`}
    >
      <Container>
        <div className="cred-section-header">
          <div className="cred-section-header-copy">
            <p className="cred-eyebrow">{credentialsConfig.education.eyebrow}</p>
            <Heading id={`${sectionId}-heading`} className="cred-section-heading">
              {credentialsConfig.education.headline}
            </Heading>
          </div>
          <p className="cred-section-supporting">
            {credentialsConfig.education.supportingStatement}
          </p>
        </div>

        {useTimeline ? (
          <EducationTimelineMotion reduced={reduced}>
            <div className="edu-track">
              <span className="edu-progress" aria-hidden="true" />
              <ol role="list">
                {records.map((rec) => (
                  <li key={rec.id}>
                    <EducationEntry record={rec} isTimeline reduced={reduced} />
                  </li>
                ))}
              </ol>
            </div>
          </EducationTimelineMotion>
        ) : (
          <div className="edu-single-wrap">
            {records.map((rec) => (
              <EducationEntry key={rec.id} record={rec} isTimeline={false} reduced={reduced} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
