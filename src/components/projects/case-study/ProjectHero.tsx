import { BackToWorkLink } from "../navigation/BackToWorkLink";
import { ArrowLeft, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

export interface ProjectHeroProps {
  project: Project;
  /** Semantic heading level ("h1" on /work/[slug]; "h3" inside dev playground demos) */
  headingAs?: "h1" | "h2" | "h3";
  headingId?: string;
  showBackLink?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Reusable oversized editorial ProjectHero foundation (Prompt 17 Sections 20–21).
 *
 * - Never truncates long project titles (`AI Voice Calling Agent`, `Oops We Did It`).
 * - Reserves generous top breathing room for global navigation and mobile safe areas.
 * - Exposes stable `data-cs-*` hooks consumed by `ProjectCaseStudyController` for
 *   masked GSAP `SplitText` entrance choreography without duplicating screen-reader text.
 */
export function ProjectHero({
  project,
  headingAs: HeadingTag = "h1",
  headingId,
  showBackLink = true,
  disableTransition = false,
  className,
}: ProjectHeroProps) {
  return (
    <header className={cn("cs-hero", className)}>
      <div className="cs-container cs-container--narrow">
        <div data-cs-eyebrow="" className="cs-hero-eyebrow">
          {showBackLink ? (
            <>
              <BackToWorkLink disableTransition={disableTransition} className="cs-back-link">
                <ArrowLeft
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>All work</span>
              </BackToWorkLink>
              <span aria-hidden="true" className="opacity-40">
                /
              </span>
            </>
          ) : null}
          <span className="cs-eyebrow">{project.primaryCategory}</span>
        </div>

        <HeadingTag id={headingId} data-cs-title="" className="cs-title">
          {project.title}
        </HeadingTag>

        {project.subtitle ? (
          <p data-cs-subtitle="" className="cs-subtitle">
            {project.subtitle}
          </p>
        ) : null}
      </div>
    </header>
  );
}
