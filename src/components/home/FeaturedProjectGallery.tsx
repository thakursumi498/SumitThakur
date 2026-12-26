import { ProjectThumbnail } from "@/components/projects/ProjectThumbnail";
import { TransitionLink } from "@/components/transitions";
import { getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type { ProjectListing } from "@/types";
import { cn } from "@/lib/utils";

export interface FeaturedProjectGalleryProps {
  projects: readonly ProjectListing[];
  showCategory?: boolean;
  showYear?: boolean;
  firstItemOverrideSrc?: string | null;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Explicit visible-thumbnail editorial gallery component (Prompt 15 Sections 27–28, 34).
 * Reusable standalone wherever a static 1-col / 2-col thumbnail gallery is explicitly desired
 * (e.g. mobile/reduced-motion showcases and dev playground comparisons).
 */
export function FeaturedProjectGallery({
  projects,
  showCategory = true,
  showYear = false,
  firstItemOverrideSrc,
  disableTransition = false,
  className,
}: FeaturedProjectGalleryProps) {
  return (
    <ul
      data-selected-work-gallery=""
      data-layout-mode="gallery"
      className={cn("selected-work-list", className)}
    >
      {projects.map((project, index) => {
        const href = getProjectCaseStudyHref(project);
        const verifiedYear = showYear && project.year ? project.year : null;

        return (
          <li
            key={project.id}
            data-selected-work-item={project.slug}
            className="selected-work-item"
          >
            <TransitionLink
              href={href}
              transitionTitle={project.name}
              disableTransition={disableTransition}
              className="selected-work-link"
            >
              <div className="selected-work-thumb-wrap">
                <ProjectThumbnail
                  project={project}
                  index={index}
                  total={projects.length}
                  overrideSrc={index === 0 ? firstItemOverrideSrc : undefined}
                />
              </div>

              <div className="selected-work-row-inner">
                <div className="selected-work-title-wrap">
                  <h3 className="selected-work-title">{project.name}</h3>
                </div>

                {showCategory || verifiedYear ? (
                  <div className="selected-work-meta-wrap">
                    {showCategory ? (
                      <span className="selected-work-category">{project.category}</span>
                    ) : null}
                    {verifiedYear ? (
                      <span className="type-caption text-[var(--color-muted-dark-text)] tabular-nums">
                        {verifiedYear}
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </TransitionLink>
          </li>
        );
      })}
    </ul>
  );
}
