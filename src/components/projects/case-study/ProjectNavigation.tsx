import { cn } from "@/lib/utils";
import type { Project, ProjectPosition } from "@/types";
import { NextProjectSection } from "../navigation/NextProjectSection";
import { ProjectNavigationBar } from "../navigation/ProjectNavigationBar";

export interface CaseStudyProjectNavigationProps {
  nextProject: Project | null;
  previousProject?: Project | null;
  nextPosition?: ProjectPosition;
  sourceId: string;
  headingAs?: "h2" | "h3" | "h4";
  disableTransition?: boolean;
  disableMotion?: boolean;
  className?: string;
}

export function ProjectNavigation({
  nextProject,
  previousProject = null,
  nextPosition,
  sourceId,
  headingAs = "h2",
  disableTransition = false,
  disableMotion = false,
  className,
}: CaseStudyProjectNavigationProps) {
  return (
    <div
      data-cs-next-nav=""
      data-next-motion={disableMotion ? "static" : "enabled"}
      data-surface="dark"
      className={cn("pn-ending", className)}
    >
      {nextProject ? (
        <NextProjectSection
          project={nextProject}
          sourceId={sourceId}
          position={nextPosition}
          headingAs={headingAs}
          disableTransition={disableTransition}
          disableMotion={disableMotion}
        />
      ) : null}
      <ProjectNavigationBar
        previous={previousProject?.slug !== nextProject?.slug ? previousProject : null}
        disableTransition={disableTransition}
        disableMotion={disableMotion}
      />
    </div>
  );
}
