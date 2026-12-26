import type { Ref } from "react";
import { ProjectImage } from "@/components/media/ProjectImage";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

export interface ProjectPreviewProps {
  ref?: Ref<HTMLDivElement>;
  project: Project;
  active?: boolean;
  className?: string;
}

/**
 * Architectural preview frame prepared for future desktop cursor-following hover previews.
 * Renders cleanly as a self-contained matte visual frame without initiating cursor tracking yet.
 */
export function ProjectPreview({ ref, project, active = true, className }: ProjectPreviewProps) {
  return (
    <div
      ref={ref}
      data-project-preview={project.slug}
      data-preview-active={active ? "true" : "false"}
      className={cn(
        "w-full max-w-[25rem] overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-floating)]",
        className
      )}
    >
      <ProjectImage
        media={project.coverImage}
        projectName={project.name}
        aspectRatio="4:3"
        hoverZoom={false}
      />
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <span className="type-body-sm font-medium text-[var(--color-text-primary)]">
          {project.name}
        </span>
        <span className="type-meta text-[var(--color-text-secondary)]">{project.category}</span>
      </div>
    </div>
  );
}
