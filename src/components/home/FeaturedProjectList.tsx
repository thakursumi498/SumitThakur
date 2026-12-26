"use client";

import type { Ref } from "react";
import { ProjectThumbnail } from "@/components/projects/ProjectThumbnail";
import { useProjectPreviewContext } from "@/components/projects/ProjectPreviewProvider";
import { TransitionLink } from "@/components/transitions";
import { getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type { ProjectListing } from "@/types";
import { cn } from "@/lib/utils";

export interface FeaturedProjectListProps {
  listRef?: Ref<HTMLUListElement>;
  projects: readonly ProjectListing[];
  showCategory?: boolean;
  showYear?: boolean;
  /** "auto" adapts cleanly between desktop fine-pointer rows & mobile/tablet/reduced gallery */
  layoutMode?: "auto" | "gallery";
  /** Callback registering each rendered row node for coordinated ScrollTrigger stagger */
  registerRowElement?: (index: number, node: HTMLLIElement | null) => void;
  /** Optional broken-image override on first item (used only in dev playground fallback test) */
  firstItemOverrideSrc?: string | null;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Single semantic featured project list (Prompt 15 Sections 7–10, 27–31).
 *
 * Renders strictly ONE `<TransitionLink>` per project across all viewports and pointer types
 * (zero duplicate accessible links):
 * - Fine-pointer Desktop (`>= 1024px`, non-reduced): Oversized editorial rows separated by
 *   `1px` hairlines with opposing horizontal hover shift (`-14px` / `+8px`), floating portal
 *   preview, and Electric Blue `View` cursor.
 * - Mobile (`< 768px`), Tablet (`768px–1023px`), coarse-pointer touch devices, and reduced
 *   motion: Visible `4:3` editorial thumbnail gallery stacked above crisp title & category.
 */
export function FeaturedProjectList({
  listRef,
  projects,
  showCategory = true,
  showYear = false,
  layoutMode = "auto",
  registerRowElement,
  firstItemOverrideSrc,
  disableTransition = false,
  className,
}: FeaturedProjectListProps) {
  const {
    activeProjectId,
    isInteractiveHoverEnabled,
    handleProjectEnter,
    handleListLeave,
    clearActiveProject,
  } = useProjectPreviewContext();

  const isHoverActive = isInteractiveHoverEnabled && layoutMode !== "gallery";

  return (
    <ul
      ref={listRef}
      data-selected-work-list=""
      data-layout-mode={layoutMode}
      data-project-cursor-zone={isHoverActive ? "" : undefined}
      onPointerLeave={isHoverActive ? handleListLeave : undefined}
      className={cn("selected-work-list", className)}
    >
      {projects.map((project, index) => {
        const href = getProjectCaseStudyHref(project);
        const verifiedYear = showYear && project.year ? project.year : null;
        const isActive = activeProjectId === project.id;

        return (
          <li
            key={project.id}
            ref={(node) => registerRowElement?.(index, node)}
            data-selected-work-item={project.slug}
            data-active-project={isActive ? "true" : "false"}
            className="selected-work-item"
          >
            <TransitionLink
              href={href}
              prefetch={false}
              transitionTitle={project.name}
              disableTransition={disableTransition}
              onNavigateStart={clearActiveProject}
              onPointerEnter={
                isHoverActive
                  ? (event) => {
                      if (event.pointerType === "touch") return;
                      handleProjectEnter(project, event.clientX, event.clientY);
                    }
                  : undefined
              }
              className="selected-work-link"
            >
              {/* Visible editorial thumbnail shown automatically on mobile, tablet, touch & reduced motion */}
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
