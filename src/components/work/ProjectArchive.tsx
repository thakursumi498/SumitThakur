"use client";

import type { Ref } from "react";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { useProjectPreviewContext } from "@/components/projects/ProjectPreviewProvider";
import { ProjectThumbnail } from "@/components/projects/ProjectThumbnail";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type { ProjectListing, WorkViewMode } from "@/types";
import { cn } from "@/lib/utils";
import { WorkEmptyState } from "./WorkEmptyState";

export interface ProjectArchiveProps {
  archiveRef?: Ref<HTMLDivElement>;
  listRef?: Ref<HTMLUListElement>;
  projects: readonly ProjectListing[];
  viewMode: WorkViewMode;
  activeCategoryLabel: string;
  itemHeadingAs?: "h2" | "h3" | "h4";
  showColumnLabels?: boolean;
  showYears?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  onResetCategory: () => void;
  onBeforeNavigate?: () => void;
  className?: string;
}

/**
 * Unified GSAP-Flip-ready Work Archive supporting BOTH Editorial List View and
 * 2-Column Editorial Grid View over ONE semantic `<ul>/<li>/<TransitionLink>` list
 * (Prompt 16 Sections 18–29).
 *
 * - Strictly zero duplicate accessible links across view modes or breakpoints.
 * - List view pairs opposing hover shifts with the shared portal `ProjectPreviewProvider`
 *   and Electric Blue `"View"` cursor.
 * - Grid view renders visible `4:3` `ProjectThumbnail` imagery with overflow-clipped
 *   hover scale and activates the circular `"View"` cursor directly via `<CursorTarget>`
 *   (no floating preview duplicate over grid imagery).
 */
export function ProjectArchive({
  archiveRef,
  listRef,
  projects,
  viewMode,
  activeCategoryLabel,
  itemHeadingAs: ItemHeadingTag = "h2",
  showColumnLabels = true,
  showYears = false,
  disableMotion = false,
  disableTransition = false,
  onResetCategory,
  onBeforeNavigate,
  className,
}: ProjectArchiveProps) {
  const {
    activeProjectId,
    isInteractiveHoverEnabled,
    handleProjectEnter,
    handleListLeave,
    clearActiveProject,
  } = useProjectPreviewContext();

  const isListPreviewActive = viewMode === "list" && isInteractiveHoverEnabled && !disableMotion;
  const isGridCursorActive = viewMode === "grid" && !disableMotion;

  const hasAnyVerifiedYear = showYears && projects.some((project) => Boolean(project.year));

  if (projects.length === 0) {
    return (
      <div ref={archiveRef} data-work-archive="" data-view-mode={viewMode} className={className}>
        <WorkEmptyState
          categoryLabel={activeCategoryLabel}
          disableMotion={disableMotion}
          onReset={onResetCategory}
        />
      </div>
    );
  }

  return (
    <div
      ref={archiveRef}
      data-work-archive=""
      data-view-mode={viewMode}
      className={cn("work-archive", className)}
    >
      {/* Subtle editorial column labels shown ONLY in List View >= 768px (Year omitted while unverified) */}
      {showColumnLabels ? (
        <div aria-hidden="true" className="work-list-columns">
          <span className="work-column-label">Project</span>
          <div className="flex items-center gap-12">
            <span className="work-column-label">Category</span>
            {hasAnyVerifiedYear ? <span className="work-column-label">Year</span> : null}
          </div>
        </div>
      ) : null}

      <ul
        ref={listRef}
        data-work-archive-list=""
        data-view-mode={viewMode}
        data-project-cursor-zone={isListPreviewActive ? "" : undefined}
        onPointerLeave={isListPreviewActive ? handleListLeave : undefined}
        className="work-archive-list"
      >
        {projects.map((project, index) => {
          const href = getProjectCaseStudyHref(project);
          const verifiedYear = showYears && project.year ? project.year : null;
          const isActive = isListPreviewActive && activeProjectId === project.id;

          const cardLink = (
            <TransitionLink
              href={href}
              transitionTitle={project.name}
              disableTransition={disableTransition}
              onNavigateStart={() => {
                clearActiveProject();
                onBeforeNavigate?.();
              }}
              onPointerEnter={
                isListPreviewActive
                  ? (event) => {
                      if (event.pointerType === "touch") return;
                      handleProjectEnter(project, event.clientX, event.clientY);
                    }
                  : undefined
              }
              className="work-archive-link"
            >
              {/* Visible 4:3 thumbnail shown in Grid View and on all narrow mobile (< 768px) */}
              <div data-work-grid-media="" className="work-grid-media-wrap">
                <div className="work-grid-media-inner">
                  <ProjectThumbnail
                    project={project}
                    index={index}
                    total={projects.length}
                    interactiveEffect={viewMode === "grid" && !disableMotion}
                  />
                </div>
              </div>

              <div data-work-row-content="" className="work-item-content">
                <div className="work-item-title-wrap">
                  <div className="work-item-title-row">
                    <ItemHeadingTag className="work-item-title">{project.name}</ItemHeadingTag>
                    <span className="work-item-arrow" aria-hidden="true">
                      <ArrowUpRight
                        className="h-5 w-5"
                        strokeWidth={ICON_STROKE_WIDTH}
                        focusable="false"
                      />
                    </span>
                  </div>
                </div>

                <div className="work-item-meta-wrap">
                  <span className="work-item-category">{project.category}</span>
                  {verifiedYear ? (
                    <span className="type-caption text-[var(--color-muted-dark-text)] tabular-nums">
                      {verifiedYear}
                    </span>
                  ) : null}
                </div>
              </div>
            </TransitionLink>
          );

          return (
            <li
              key={project.id}
              data-flip-id={project.id}
              data-work-item={project.slug}
              data-active-project={isActive ? "true" : "false"}
              className="work-archive-item"
            >
              {isGridCursorActive ? (
                <CursorTarget mode="project" label="View" as="div">
                  {cardLink}
                </CursorTarget>
              ) : (
                cardLink
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
