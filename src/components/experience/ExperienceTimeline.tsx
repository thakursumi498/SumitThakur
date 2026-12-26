import Image from "next/image";
import { Reveal, TextReveal } from "@/components/animations";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { ArrowUpRight } from "@/components/ui/Icons";
import { experienceConfig } from "@/config/experience";
import type { PublishedExperience } from "@/lib/experience/registry";
import { ProjectReference } from "./ProjectReference";
import { TimelineMotion } from "./TimelineMotion";

type RoleProps = { role: PublishedExperience };

export function ExperiencePeriod({ role: { period, dates } }: RoleProps) {
  return (
    <span className="experience-period">
      <time dateTime={period.startDate}>{dates.start}</time>
      {dates.end && (
        <> — {period.isCurrent ? dates.end : <time dateTime={period.endDate}>{dates.end}</time>}</>
      )}
    </span>
  );
}

function CompanyLogo({ role: { company } }: RoleProps) {
  const { logo, initials } = company;
  if (logo?.devSpecimen) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- Development-only inline SVG fixture specimen
      <img
        className="experience-logo"
        src={logo.src}
        width={logo.width}
        height={logo.height}
        alt={logo.alt}
      />
    );
  }
  if (logo) {
    return (
      <Image
        className="experience-logo"
        src={logo.src}
        width={logo.width}
        height={logo.height}
        alt={logo.alt}
        sizes="64px"
      />
    );
  }
  return (
    <span className="experience-monogram" aria-hidden="true">
      {initials}
    </span>
  );
}

function CompanyIdentity({ role }: RoleProps) {
  const { name, website, description, industry } = role.company;
  return (
    <div className="experience-company">
      <CompanyLogo role={role} />
      <div>
        {website ? (
          <CursorTarget as="span" mode="external">
            <a
              className="ds-link-underline"
              href={website}
              target="_blank"
              rel="noopener noreferrer"
            >
              {name}
              <ArrowUpRight aria-hidden="true" size={18} />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </CursorTarget>
        ) : (
          name
        )}
        {industry && <span className="experience-industry">{industry}</span>}
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function RoleDetails({ role }: RoleProps) {
  const { contributions, achievements, technologies, projects } = role;
  const count =
    contributions.length + achievements.length + projects.length + Number(technologies.length > 0);
  if (!count) return null;
  const body = (
    <div className="experience-details" id={`details-${role.anchor}`}>
      {contributions.length > 0 && (
        <div>
          <h4 className="experience-label">Technical contributions</h4>
          <ol role="list" className="experience-contributions">
            {contributions.map(({ title, summary, technicalContext, verifiedOutcome }, index) => (
              <li key={title}>
                <span className="experience-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h5>{title}</h5>
                  <p>{summary}</p>
                  {technicalContext && (
                    <p className="experience-contribution-meta">{technicalContext}</p>
                  )}
                  {verifiedOutcome && (
                    <p className="experience-contribution-meta">{verifiedOutcome}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
      {achievements.length > 0 && (
        <div>
          <h4 className="experience-label">Verified achievements</h4>
          <ul className="experience-bullets">
            {achievements.map(({ text, measurement }) => (
              <li key={text}>
                {text}
                {measurement && (
                  <p className="experience-measurement">
                    {measurement.metric}: {measurement.baseline} → {measurement.result}{" "}
                    {measurement.unit} ({measurement.period}).
                  </p>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      {technologies.length > 0 && (
        <div>
          <h4 className="experience-label">Technologies</h4>
          <ul role="list" className="experience-tech-list">
            {technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </div>
      )}
      {projects.length > 0 && (
        <div>
          <h4 className="experience-label">Selected contributions</h4>
          <ul role="list">
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectReference project={project} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
  if (count < 2) return body;
  return (
    <details
      id={`disclosure-${role.anchor}`}
      className="experience-disclosure"
      suppressHydrationWarning
    >
      <summary>
        <span className="experience-expand">View role details</span>
        <span className="experience-collapse">Show less</span>
        <span className="sr-only">
          {" "}
          for {role.roleTitle} at {role.company.name}
        </span>
        <span aria-hidden="true" className="experience-toggle" />
      </summary>
      {body}
    </details>
  );
}

function ExperienceEntry({ role, reduced }: RoleProps & { reduced: boolean }) {
  const { summary, responsibilities, place, employment, duration, period } = role;
  return (
    <article
      className="experience-entry"
      id={role.anchor}
      tabIndex={-1}
      aria-labelledby={`title-${role.anchor}`}
    >
      <span className="experience-marker" aria-hidden="true" />
      <div className="experience-metadata">
        <ExperiencePeriod role={role} />
        {period.isCurrent && (
          <span className="experience-current-indicator">
            <span className="experience-current-dot" aria-hidden="true" />
            Current role
          </span>
        )}
        {duration && <span>{duration}</span>}
        {employment && <span>{employment}</span>}
      </div>
      <div className="experience-role">
        <Reveal preset="subtle-text" start="top 98%" duration={0.5} disabled={reduced}>
          <CompanyIdentity role={role} />
        </Reveal>
        <div id={`title-${role.anchor}`}>
          <TextReveal
            as="h3"
            className="experience-role-title"
            duration={0.82}
            stagger={0.08}
            start="top 98%"
            disabled={reduced}
          >
            {role.roleTitle}
          </TextReveal>
        </div>
        {place && <p className="experience-place">{place}</p>}
        {summary && <p className="experience-summary">{summary}</p>}
        {responsibilities.length > 0 && (
          <Reveal
            preset="subtle-text"
            start="top 98%"
            duration={0.55}
            disabled={reduced}
            className="experience-responsibilities"
          >
            <h4 className="experience-label">Responsibilities</h4>
            <ul className="experience-bullets">
              {responsibilities.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          </Reveal>
        )}
        <RoleDetails role={role} />
      </div>
    </article>
  );
}

export function ProfessionalExperienceTimeline({
  roles,
  reduced = false,
}: {
  roles: readonly PublishedExperience[];
  reduced?: boolean;
}) {
  if (!roles.length) return null;
  return (
    <TimelineMotion reduced={reduced}>
      <h2 className="sr-only">Professional experience</h2>
      {roles.length >= experienceConfig.navigationMinimum && (
        <nav className="experience-navigation" aria-label="Career navigation">
          <p className="experience-label">Career index</p>
          <ol role="list">
            {roles.map((role) => (
              <li key={role.id}>
                <a href={`#${role.anchor}`}>
                  <span className="experience-nav-years">{role.navYears}</span>
                  <span className="experience-nav-company">{role.company.name}</span>
                  <small>{role.roleTitle}</small>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="experience-track">
        {roles.length > 1 && <span className="experience-progress" aria-hidden="true" />}
        <ol role="list">
          {roles.map((role) => (
            <li key={role.id}>
              <ExperienceEntry role={role} reduced={reduced} />
            </li>
          ))}
        </ol>
      </div>
    </TimelineMotion>
  );
}
