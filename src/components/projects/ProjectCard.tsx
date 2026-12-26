import Link from "next/link";
import type { Ref } from "react";
import { ImageReveal } from "@/components/media/ImageReveal";
import type { MediaAspectRatio } from "@/components/media/MediaFrame";
import { ProjectImage } from "@/components/media/ProjectImage";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { IMAGE_HOVER_PRESETS } from "@/lib/animations/hover";
import { cn } from "@/lib/utils";
import type { ImageHoverPresetName, Project } from "@/types";
import { ProjectCategory } from "./ProjectCategory";

export interface ProjectCardProps {
  ref?: Ref<HTMLElement>;
  project: Project;
  aspectRatio?: MediaAspectRatio;
  matte?: boolean;
  showDescription?: boolean;
  /** Standardized editorial hover preset (Prompt 09 Section 18) */
  hoverPreset?: ImageHoverPresetName;
  className?: string;
}

/**
 * Editorial project grid card — large zero-radius visual, crisp title & hairline below.
 * Supports all 6 restrained image hover presets without 3D distortion or dashboard chrome.
 */
export function ProjectCard({
  ref,
  project,
  aspectRatio = "4:3",
  matte = true,
  showDescription = false,
  hoverPreset = "view-cursor",
  className,
}: ProjectCardProps) {
  const verifiedYear = project.year ?? null;
  const preset = IMAGE_HOVER_PRESETS[hoverPreset];
  const cursorAttr = preset.cursorMode ?? "project";
  const cursorLabel = preset.cursorLabel ?? "View";

  return (
    <article
      ref={ref}
      data-project-card={project.slug}
      data-hover-preset={hoverPreset}
      className={cn("w-full", className)}
    >
      <Link
        href={`/work/${project.slug}`}
        data-cursor={cursorAttr}
        data-cursor-label={cursorLabel}
        className="group/project block"
      >
        <ImageReveal direction="up">
          <div className="overflow-hidden">
            <div
              className={cn(
                "transition-transform duration-700 ease-[var(--ease-standard)]",
                preset.mediaScaleClass
              )}
            >
              <ProjectImage
                media={project.coverImage}
                projectName={project.name}
                aspectRatio={aspectRatio}
                matte={matte}
                hoverZoom={false}
              />
            </div>
          </div>
        </ImageReveal>

        <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-[var(--color-border)] pb-4">
          <h3 className="type-heading-md transition-editorial text-[var(--color-text-primary)] group-hover/project:text-[var(--color-accent-text)]">
            {project.name}
          </h3>
          <ArrowUpRight
            className="transition-editorial h-4 w-4 shrink-0 text-[var(--color-text-secondary)] group-hover/project:translate-x-1 group-hover/project:-translate-y-1 group-hover/project:text-[var(--color-accent-text)]"
            strokeWidth={ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
        </div>

        <div className="mt-3.5 flex flex-wrap items-baseline justify-between gap-3">
          <ProjectCategory category={project.category} />
          {verifiedYear ? (
            <span className="type-caption text-[var(--color-text-secondary)] tabular-nums">
              {verifiedYear}
            </span>
          ) : null}
        </div>

        {showDescription ? (
          <p className="type-body-sm mt-3 max-w-xl text-[var(--color-text-secondary)]">
            {project.shortDescription}
          </p>
        ) : null}
      </Link>
    </article>
  );
}
