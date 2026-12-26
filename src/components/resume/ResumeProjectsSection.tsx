import Image from "next/image";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ExternalLink, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { ResumeProject, ResumeViewMode } from "@/types/resume";

export interface ResumeProjectsSectionProps {
  projects: readonly ResumeProject[];
  mode: ResumeViewMode;
}

/**
 * Recruiter-focused Selected Projects section (`#projects`, Section 10).
 *
 * - Consumes strictly published projects from `PROJECT_REGISTRY`.
 * - Renders only verified project descriptions, stack items, highlights, and safe links.
 * - Clearly labels illustrative concept visuals in Portfolio Mode so demo mockups are never
 *   mistaken for real shipped screenshots; hides thumbnails in Recruiter Mode and print.
 */
export function ResumeProjectsSection({ projects, mode }: ResumeProjectsSectionProps) {
  if (projects.length === 0) return null;

  const isRecruiter = mode === "recruiter";

  return (
    <section
      id="projects"
      tabIndex={-1}
      aria-labelledby="resume-projects-heading"
      data-resume-section="projects"
      className="res-section"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Portfolio</p>
          <div className="res-section-title-row">
            <h2 id="resume-projects-heading" className="res-section-title">
              Selected Projects
            </h2>
            <span className="res-section-meta">
              {projects.length} {projects.length === 1 ? "project" : "projects"}
            </span>
          </div>
        </div>

        <ol
          role="list"
          className={
            isRecruiter ? "res-projects-list res-projects-list--compact" : "res-projects-list"
          }
        >
          {projects.map((project, index) => (
            <li key={project.id} data-resume-reveal="" className="res-project-row">
              <div className="res-project-content">
                <div className="res-project-top">
                  <span className="res-project-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="res-project-heading-group">
                    <h3 className="res-project-title">
                      <TransitionLink
                        href={project.caseStudyHref}
                        transitionTitle={project.title}
                        className="res-project-title-link"
                      >
                        <span>{project.title}</span>
                      </TransitionLink>
                    </h3>
                    <p className="res-project-type">{project.projectType}</p>
                  </div>
                </div>

                <p className="res-project-summary">{project.summary}</p>

                {project.personalContribution ? (
                  <p className="res-project-role">
                    <span className="res-sublabel">Contribution:</span>{" "}
                    {project.personalContribution}
                  </p>
                ) : null}

                {project.highlights.length > 0 ? (
                  <ul className="res-bullets mt-2.5">
                    {project.highlights.map((highlight, idx) => (
                      <li key={idx}>{highlight}</li>
                    ))}
                  </ul>
                ) : null}

                {project.stack.length > 0 ? (
                  <ul
                    role="list"
                    aria-label={`${project.title} technical stack`}
                    className="res-pill-list mt-3"
                  >
                    {project.stack.map((tech) => (
                      <li key={tech} className="res-tech-pill">
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="res-project-links">
                  <TransitionLink
                    href={project.caseStudyHref}
                    transitionTitle={project.title}
                    aria-label={`Read ${project.title} case study`}
                    className="res-project-action"
                  >
                    <span>Case study</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </TransitionLink>

                  <span className="res-print-route-path" aria-hidden="true">
                    {project.caseStudyHref}
                  </span>

                  {project.liveUrl ? (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title} live demonstration`}
                      className="res-project-action"
                    >
                      <span>Live demo</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}

                  {project.repositoryUrl ? (
                    <a
                      href={project.repositoryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${project.title} public source repository`}
                      className="res-project-action"
                    >
                      <span>Repository</span>
                      <ExternalLink
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}
                </div>
              </div>

              {!isRecruiter && project.thumbnail ? (
                <figure className="res-project-media" data-resume-no-print="">
                  <TransitionLink
                    href={project.caseStudyHref}
                    transitionTitle={project.title}
                    aria-label={`Open ${project.title} case study preview`}
                    className="res-project-thumb-wrap"
                  >
                    <Image
                      src={project.thumbnail.src}
                      alt={project.thumbnail.alt}
                      width={project.thumbnail.width}
                      height={project.thumbnail.height}
                      sizes="(max-width: 767px) 100vw, 220px"
                      placeholder={project.thumbnail.blurDataURL ? "blur" : undefined}
                      blurDataURL={project.thumbnail.blurDataURL}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </TransitionLink>
                  {project.thumbnail.isConceptVisual ? (
                    <figcaption className="res-concept-caption">
                      Illustrative concept visual
                    </figcaption>
                  ) : null}
                </figure>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
