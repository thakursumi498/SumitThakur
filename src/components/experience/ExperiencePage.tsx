import { AboutResumeAction } from "@/components/about/AboutResumeAction";
import { Container } from "@/components/layout/Container";
import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight } from "@/components/ui/Icons";
import { aboutConfig } from "@/config/about";
import { resolveRouteTransitionTitle } from "@/lib/animations/navigation";
import type { ExperiencePageData } from "@/lib/experience/registry";
import type { getPublicResume } from "@/lib/experience/server";
import { getFeaturedProjects } from "@/lib/projects/getFeaturedProjects";
import type { PublishedEducationRecord } from "@/types/education";
import { ExperienceHero } from "./ExperienceHero";
import { ProfessionalExperienceTimeline } from "./ExperienceTimeline";
import { ProjectReference } from "./ProjectReference";

type Resume = ReturnType<typeof getPublicResume>;

// No employment relationship is implied by these independently published case studies.
function SelectedProjects() {
  const projects = getFeaturedProjects()
    .filter((project) => project.caseStudyStatus !== "draft")
    .slice(0, 3);
  if (!projects.length) return null;
  return (
    <section className="experience-projects" aria-label="Selected projects">
      <div className="experience-projects-heading">
        <h2 className="experience-label">Selected projects</h2>
        <TransitionLink
          className="ds-link-underline"
          href="/work"
          transitionTitle={resolveRouteTransitionTitle("/work")}
        >
          View all work <ArrowUpRight size={18} aria-hidden="true" />
        </TransitionLink>
      </div>
      <ul role="list">
        {projects.map((project, index) => (
          <li key={project.id}>
            <ProjectReference project={project} index={index} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ExperienceConclusion({ resume }: { resume: Resume }) {
  return (
    <section className="experience-conclusion">
      <div>
        <h2>Let’s talk.</h2>
        {resume && (
          <AboutResumeAction
            actionOverride={{
              href: resume.href,
              label: resume.isDownload
                ? aboutConfig.actions.resumeLabelDownload
                : aboutConfig.actions.resumeLabelView,
              download: resume.isDownload,
              external: resume.isExternal,
              ariaLabel: resume.isExternal ? "View resume (opens in a new tab)" : undefined,
              transitionTitle: resolveRouteTransitionTitle(resume.href),
            }}
          />
        )}
      </div>
      <CircularMagneticButton
        variant="blue"
        size="lg"
        href="/contact"
        transitionTitle={resolveRouteTransitionTitle("/contact")}
      >
        Get in touch
      </CircularMagneticButton>
    </section>
  );
}

export function ExperiencePage({
  history,
  resume,
  educationSummary = null,
  specimen = false,
  reduced = false,
}: {
  history: ExperiencePageData;
  resume: Resume;
  educationSummary?: PublishedEducationRecord | null;
  specimen?: boolean;
  reduced?: boolean;
}) {
  return (
    <div data-surface="light" className="experience-page">
      <Container>
        <ExperienceHero history={history} specimen={specimen} />
        {history.roles.length ? (
          <ProfessionalExperienceTimeline roles={history.roles} reduced={reduced} />
        ) : (
          <SelectedProjects />
        )}
        {educationSummary && (
          <aside className="exp-edu-reference" aria-label="Academic foundation">
            <div className="exp-edu-reference-copy">
              <p className="cred-eyebrow">Academic foundation</p>
              <p className="exp-edu-reference-title">{educationSummary.qualification}</p>
              <p className="exp-edu-reference-sub">
                {educationSummary.institution.name} · {educationSummary.periodDisplay}
              </p>
            </div>
            <TransitionLink
              href="/about#education"
              transitionTitle={resolveRouteTransitionTitle("/about")}
              className="ds-link-underline exp-edu-reference-link"
            >
              Education on About <ArrowUpRight size={17} aria-hidden="true" />
            </TransitionLink>
          </aside>
        )}
        <ExperienceConclusion resume={resume} />
      </Container>
    </div>
  );
}
