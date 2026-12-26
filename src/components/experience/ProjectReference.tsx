import Image from "next/image";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight } from "@/components/ui/Icons";
import { getProjectCaseStudyHref, getNextProjectMedia } from "@/lib/projects/projectListing";
import type { Project } from "@/types";

export function ProjectReference({ project, index }: { project: Project; index?: number }) {
  const thumbnail = index === undefined && getNextProjectMedia(project.assets);
  return (
    <CursorTarget mode="project" label="View">
      <TransitionLink
        href={getProjectCaseStudyHref(project)}
        transitionTitle={project.title}
        className="experience-project"
      >
        {index !== undefined && (
          <span className="experience-index" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
        {thumbnail && (
          <Image
            className="experience-thumbnail"
            src={thumbnail.src}
            alt={thumbnail.alt}
            width={thumbnail.width}
            height={thumbnail.height}
            sizes="120px"
          />
        )}
        <span className="experience-project-name">{project.title}</span>
        <span className="experience-project-summary">{project.summary}</span>
        <ArrowUpRight aria-hidden="true" strokeWidth={1.5} />
      </TransitionLink>
    </CursorTarget>
  );
}
