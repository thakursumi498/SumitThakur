import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { ResolvedBiographyProject } from "@/types/biography";
import { cn } from "@/lib/utils";

export interface BiographyRelatedProjectProps {
  projects: readonly ResolvedBiographyProject[];
  label?: string;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Restrained canonical project references embedded cleanly inside biography chapters
 * (Prompt 22 Sections 41–42). Only links published canonical projects via `TransitionLink`.
 */
export function BiographyRelatedProject({
  projects,
  label = "Related work",
  disableTransition = false,
  className,
}: BiographyRelatedProjectProps) {
  if (projects.length === 0) {
    return null;
  }

  return (
    <div data-bio-related-projects="" className={cn("bio-related-group", className)}>
      <p className="bio-eyebrow">{label}</p>
      <ul className="bio-related-list" role="list">
        {projects.map((project) => (
          <li key={project.id}>
            <TransitionLink
              href={project.href}
              transitionTitle={project.title}
              disableTransition={disableTransition}
              className="bio-related-link"
            >
              <span className="type-body-md font-medium">{project.title}</span>
              <span className="bio-related-meta">
                <span>{project.category}</span>
                <ArrowUpRight
                  className="bio-related-arrow h-4 w-4"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </span>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
