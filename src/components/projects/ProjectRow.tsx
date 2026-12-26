import Link from "next/link";
import type { Ref } from "react";
import { ProjectImage } from "@/components/media/ProjectImage";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";
import { ProjectCategory } from "./ProjectCategory";

export interface ProjectRowProps {
  ref?: Ref<HTMLLIElement>;
  project: Project;
  index?: number;
  showYear?: boolean;
  /** Softens non-hovered sibling rows slightly when another row is active */
  dimmed?: boolean;
  /** Callback fired on desktop pointer enter for cursor-following project preview engines */
  onPreviewEnter?: (project: Project) => void;
  /** Callback fired on desktop pointer leave */
  onPreviewLeave?: (project: Project) => void;
  className?: string;
}

/**
 * Dennis Snellenberg–inspired editorial work row.
 * - Desktop (>= 1024px): Full-width typographic row with outward horizontal hover shift,
 *   contextual "View" cursor trigger, optional sibling dimming, and preview callbacks.
 * - Mobile (< 1024px): Static editorial image preview stacked cleanly above title & metadata.
 */
export function ProjectRow({
  ref,
  project,
  index,
  showYear = true,
  dimmed = false,
  onPreviewEnter,
  onPreviewLeave,
  className,
}: ProjectRowProps) {
  const verifiedYear = project.year ?? null;

  return (
    <li
      ref={ref}
      data-project-row={project.slug}
      data-project-index={index}
      className={cn(
        "transition-editorial border-b border-[var(--color-border)] first:border-t",
        dimmed ? "lg:opacity-45" : "lg:opacity-100",
        className
      )}
    >
      <Link
        href={`/work/${project.slug}`}
        data-project-preview-trigger={project.slug}
        data-cursor="project"
        data-cursor-label="View"
        onPointerEnter={onPreviewEnter ? () => onPreviewEnter(project) : undefined}
        onPointerLeave={onPreviewLeave ? () => onPreviewLeave(project) : undefined}
        className="group/project transition-editorial block py-8 lg:py-10"
      >
        {/* Mobile & Tablet (< 1024px): Static editorial preview card */}
        <div className="flex flex-col gap-5 lg:hidden">
          <ProjectImage
            media={project.coverImage}
            projectName={project.name}
            aspectRatio="4:3"
            matte
            hoverZoom={false}
          />
          <div className="flex items-baseline justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-4">
            <h3 className="type-heading-md text-[var(--color-text-primary)]">{project.name}</h3>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-[var(--color-text-secondary)]"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <ProjectCategory category={project.category} />
            {showYear && verifiedYear ? (
              <span className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                {verifiedYear}
              </span>
            ) : null}
          </div>
        </div>

        {/* Desktop (>= 1024px): Signature editorial row with subtle horizontal shift */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:items-baseline lg:gap-6">
          <div className="transition-editorial flex items-baseline gap-6 group-hover/project:-translate-x-3 group-hover/project:opacity-65 lg:col-span-7">
            {typeof index === "number" ? (
              <span className="type-meta text-[var(--color-text-secondary)] tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
            ) : null}
            <h3 className="type-project-title text-[var(--color-text-primary)]">{project.name}</h3>
          </div>

          <div className="transition-editorial flex items-baseline justify-end gap-8 group-hover/project:translate-x-3 group-hover/project:opacity-65 lg:col-span-5">
            <ProjectCategory category={project.category} />
            {showYear && verifiedYear ? (
              <span className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                {verifiedYear}
              </span>
            ) : null}
            <ArrowUpRight
              className="transition-editorial h-5 w-5 shrink-0 text-[var(--color-text-primary)] group-hover/project:translate-x-0.5 group-hover/project:-translate-y-0.5"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
          </div>
        </div>
      </Link>
    </li>
  );
}
