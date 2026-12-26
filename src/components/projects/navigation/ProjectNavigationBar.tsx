import { Magnetic } from "@/components/interactions/Magnetic";
import { TransitionLink } from "@/components/transitions";
import { ArrowLeft, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { projectNavigationConfig } from "@/config/project-navigation";
import { getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type { Project } from "@/types";
import { BackToWorkLink } from "./BackToWorkLink";

export function ProjectNavigationBar({
  previous,
  disableMotion,
  disableTransition,
}: {
  previous: Project | null;
  disableMotion: boolean;
  disableTransition: boolean;
}) {
  return (
    <nav aria-label="Case study navigation" className="pn-navigation cs-container">
      {previous && projectNavigationConfig.showPrevious ? (
        <TransitionLink
          href={getProjectCaseStudyHref(previous)}
          transitionTitle={previous.title}
          prefetch={false}
          disableTransition={disableTransition}
          data-previous-project-slug={previous.slug}
          className="pn-previous"
        >
          <ArrowLeft
            aria-hidden="true"
            className="pn-previous-arrow"
            strokeWidth={ICON_STROKE_WIDTH}
          />
          <span>
            <span className="pn-previous-label">Previous project</span>
            <span className="pn-previous-title">{previous.title}</span>
          </span>
        </TransitionLink>
      ) : null}
      <Magnetic disabled={disableMotion} preset="subtle" className="pn-return">
        <BackToWorkLink
          disableTransition={disableTransition}
          data-return-to-work=""
          className="pn-return-link"
        >
          All work
        </BackToWorkLink>
      </Magnetic>
    </nav>
  );
}
