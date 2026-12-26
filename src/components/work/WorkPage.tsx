"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import {
  ProjectPreviewProvider,
  useProjectPreviewContext,
} from "@/components/projects/ProjectPreviewProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { workConfig } from "@/config/work";
import {
  parseWorkQueryFromSearch,
  useProjectImagePreload,
  useProjectLayoutTransition,
  useWorkFilters,
  useWorkQueryState,
  useWorkView,
  type ParsedWorkQueryState,
} from "@/hooks";
import { createWorkEntranceTimeline, waitForFontsReady } from "@/lib/animations";
import { trackPortfolioEvent } from "@/lib/analytics/client";
import type { ProjectListing, WorkCategoryDefinition, WorkCategoryId, WorkViewMode } from "@/types";
import { cn } from "@/lib/utils";
import { ProjectArchive } from "./ProjectArchive";
import { WorkHero } from "./WorkHero";
import { WorkToolbar } from "./WorkToolbar";

export interface WorkPageProps {
  projects: readonly ProjectListing[];
  categories?: readonly WorkCategoryDefinition[];
  heading?: string;
  headingAs?: "h1" | "h3";
  sectionId?: string;
  initialCategory?: WorkCategoryId;
  initialView?: WorkViewMode;
  enableUrlState?: boolean;
  enableViewPersistence?: boolean;
  includeEmptyCategories?: boolean;
  showClosingBand?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

interface WorkPageInnerProps extends Omit<
  WorkPageProps,
  | "projects"
  | "categories"
  | "initialCategory"
  | "initialView"
  | "enableUrlState"
  | "enableViewPersistence"
  | "includeEmptyCategories"
> {
  activeCategory: WorkCategoryId;
  activeCategoryLabel: string;
  categoriesWithCounts: ReturnType<typeof useWorkFilters>["categoriesWithCounts"];
  filteredProjects: readonly ProjectListing[];
  effectiveViewMode: WorkViewMode;
  canSwitchView: boolean;
  listRef: React.RefObject<HTMLUListElement | null>;
  sectionRef: React.RefObject<HTMLElement | null>;
  onSelectCategory: (categoryId: WorkCategoryId) => void;
  onSelectView: (mode: WorkViewMode) => void;
  onCancelTransition: () => void;
  isLayoutTransitioning: boolean;
  isScrollReady: boolean;
  announcement: string;
}

function WorkPageInner({
  heading = workConfig.work.heading,
  headingAs = "h1",
  sectionId = "work-archive",
  showClosingBand = true,
  disableMotion = false,
  disableTransition = false,
  activeCategory,
  activeCategoryLabel,
  categoriesWithCounts,
  filteredProjects,
  effectiveViewMode,
  canSwitchView,
  listRef,
  sectionRef,
  onSelectCategory,
  onSelectView,
  onCancelTransition,
  isLayoutTransitioning,
  isScrollReady,
  announcement,
  className,
}: WorkPageInnerProps) {
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const toolbarRef = useRef<HTMLDivElement | null>(null);
  const archiveRef = useRef<HTMLDivElement | null>(null);

  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: routeTransitionPhase } = usePageTransition();
  const { clearActiveProject } = useProjectPreviewContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const isReadyForEntrance = !isPreloaderActive && routeTransitionPhase === "idle";

  // Preload preview images lazily for List view once archive approaches viewport
  useProjectImagePreload({
    sectionRef,
    projects: filteredProjects,
    enabled: !effectiveReduced && effectiveViewMode === "list",
  });

  // Coordinated Work page entrance timeline (runs once preloader & route curtain clear)
  useEffect(() => {
    const headingEl = headingRef.current;
    if (!headingEl || effectiveReduced || !isReadyForEntrance) {
      return;
    }

    let cancelled = false;
    let cleanupEntrance: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !headingEl.isConnected) return;
      try {
        cleanupEntrance = createWorkEntranceTimeline(
          {
            heading: headingEl,
            toolbar: toolbarRef.current,
            archive: archiveRef.current,
          },
          { simplified: isSimplified }
        );
      } catch {
        // Fail-open safeguard: content stays 100% readable
      }
    });

    return () => {
      cancelled = true;
      cleanupEntrance?.();
      cleanupEntrance = null;
    };
  }, [effectiveReduced, isSimplified, isReadyForEntrance]);

  const handleCategoryClick = useCallback(
    (categoryId: WorkCategoryId) => {
      clearActiveProject();
      onSelectCategory(categoryId);
    },
    [clearActiveProject, onSelectCategory]
  );

  const handleViewClick = useCallback(
    (mode: WorkViewMode) => {
      clearActiveProject();
      onSelectView(mode);
    },
    [clearActiveProject, onSelectView]
  );

  const headingId = `${sectionId}-heading`;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      data-surface="light"
      data-work-page=""
      data-work-category={activeCategory}
      data-work-view={effectiveViewMode}
      data-work-scroll-ready={isScrollReady ? "" : undefined}
      data-work-transitioning={isLayoutTransitioning ? "true" : "false"}
      aria-labelledby={headingId}
      className={cn("work-page", className)}
    >
      <div className="work-container">
        <WorkHero
          headingRef={headingRef}
          headingId={headingId}
          headingAs={headingAs}
          heading={heading}
        />

        <WorkToolbar
          ref={toolbarRef}
          categories={categoriesWithCounts}
          activeCategory={activeCategory}
          activeView={effectiveViewMode}
          showCounts={workConfig.work.showCategoryCounts}
          showViewSwitcher={canSwitchView}
          disableMotion={effectiveReduced}
          onSelectCategory={handleCategoryClick}
          onSelectView={handleViewClick}
        />

        {/* Polite screen-reader live announcement strictly on filter/view changes */}
        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {announcement}
        </p>

        <ProjectArchive
          archiveRef={archiveRef}
          listRef={listRef}
          projects={filteredProjects}
          viewMode={effectiveViewMode}
          activeCategoryLabel={activeCategoryLabel}
          itemHeadingAs={headingAs === "h1" ? "h2" : "h4"}
          showColumnLabels={workConfig.work.showColumnLabels}
          showYears={workConfig.work.showProjectYears}
          disableMotion={effectiveReduced}
          disableTransition={disableTransition}
          onResetCategory={() => handleCategoryClick("all")}
          onBeforeNavigate={onCancelTransition}
        />

        {showClosingBand ? (
          <div className="work-closing">
            <div className="work-closing-inner">
              <div>
                <p className="type-eyebrow text-[var(--color-muted-dark-text)]">Next Step</p>
                <p className="type-heading-md mt-2 text-[var(--color-charcoal)]">
                  {workConfig.work.closingPrompt}
                </p>
              </div>

              <TransitionLink
                href={workConfig.work.closingActionHref}
                disableTransition={disableTransition}
                className="ds-link-underline type-body-lg inline-flex shrink-0 items-center gap-2 font-medium whitespace-nowrap text-[var(--color-charcoal)] transition-colors hover:text-[var(--color-electric-blue)]"
              >
                <span>{workConfig.work.closingActionLabel}</span>
                <ArrowUpRight
                  className="h-5 w-5"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/**
 * Dedicated `/work` Project Archive interactive coordinator (Prompt 16).
 * Receives server-rendered published project data from `src/app/work/page.tsx` so SEO
 * crawlers and non-JS clients get the full semantic project catalog immediately.
 */
export function WorkPage({
  projects,
  categories = workConfig.categories,
  initialCategory = workConfig.work.defaultCategory,
  initialView = workConfig.work.defaultDesktopView,
  enableUrlState = workConfig.work.enableUrlState,
  enableViewPersistence = workConfig.work.enableViewPersistence,
  includeEmptyCategories = false,
  disableMotion = false,
  ...rest
}: WorkPageProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [isCategoryReady, setIsCategoryReady] = useState(!enableUrlState);

  const {
    activeCategory,
    activeCategoryLabel,
    setActiveCategory,
    categoriesWithCounts,
    filteredProjects,
  } = useWorkFilters({
    projects,
    categories,
    initialCategory,
    includeEmptyCategories,
  });

  const {
    isViewReady,
    effectiveViewMode,
    canSwitchView,
    supportsListHoverPreview,
    setViewMode,
    applyExternalView,
  } = useWorkView({
    initialView,
    enablePersistence: enableViewPersistence,
  });

  const projectKeysSignature = useMemo(
    () => filteredProjects.map((project) => project.id).join(","),
    [filteredProjects]
  );

  const { isTransitioning, prepareTransition, cancelActiveTransition } = useProjectLayoutTransition(
    {
      containerRef: listRef,
      activeCategory,
      effectiveViewMode,
      projectKeysSignature,
      disabled: disableMotion,
    }
  );

  const handleExternalQueryState = useCallback(
    (parsed: ParsedWorkQueryState) => {
      if (parsed.category !== activeCategory) {
        prepareTransition("filter");
        setActiveCategory(parsed.category);
        const restored = categoriesWithCounts.find((cat) => cat.id === parsed.category);
        if (restored) {
          const noun = restored.count === 1 ? "project" : "projects";
          setAnnouncement(`Showing ${restored.count} ${noun} in ${restored.label}.`);
        }
      }
      if (parsed.view && parsed.view !== effectiveViewMode) {
        prepareTransition("view");
        applyExternalView(parsed.view);
      }
    },
    [
      activeCategory,
      categoriesWithCounts,
      effectiveViewMode,
      prepareTransition,
      setActiveCategory,
      applyExternalView,
    ]
  );

  const { syncQuery } = useWorkQueryState({
    enabled: enableUrlState,
    categories,
    onExternalStateChange: handleExternalQueryState,
  });

  // Hydrate initial URL query category cleanly on mount without triggering unwanted Flip animation
  useEffect(() => {
    if (!enableUrlState || typeof window === "undefined") {
      return;
    }
    const parsed = parseWorkQueryFromSearch(window.location.search, categories);
    queueMicrotask(() => {
      if (parsed.category !== initialCategory) setActiveCategory(parsed.category);
      setIsCategoryReady(true);
    });
  }, [enableUrlState, categories, initialCategory, setActiveCategory]);

  const handleSelectCategory = useCallback(
    (categoryId: WorkCategoryId) => {
      if (categoryId === activeCategory) return;
      prepareTransition("filter");
      setActiveCategory(categoryId);
      syncQuery({ category: categoryId }, "push");
      trackPortfolioEvent("project_filter_changed", { category: categoryId });

      const nextDef = categoriesWithCounts.find((cat) => cat.id === categoryId);
      if (nextDef) {
        const noun = nextDef.count === 1 ? "project" : "projects";
        setAnnouncement(`Showing ${nextDef.count} ${noun} in ${nextDef.label}.`);
      }
    },
    [activeCategory, prepareTransition, setActiveCategory, syncQuery, categoriesWithCounts]
  );

  const handleSelectView = useCallback(
    (mode: WorkViewMode) => {
      if (mode === effectiveViewMode) return;
      prepareTransition("view");
      setViewMode(mode);
      syncQuery(
        {
          category: activeCategory,
          view: mode === workConfig.work.defaultDesktopView ? null : mode,
        },
        "replace"
      );
      setAnnouncement(`Switched archive to ${mode} view.`);
    },
    [effectiveViewMode, prepareTransition, setViewMode, syncQuery, activeCategory]
  );

  return (
    <ProjectPreviewProvider
      projects={filteredProjects}
      listRef={listRef}
      disabled={disableMotion || !supportsListHoverPreview || isTransitioning}
    >
      <WorkPageInner
        {...rest}
        disableMotion={disableMotion}
        activeCategory={activeCategory}
        activeCategoryLabel={activeCategoryLabel}
        categoriesWithCounts={categoriesWithCounts}
        filteredProjects={filteredProjects}
        effectiveViewMode={effectiveViewMode}
        canSwitchView={canSwitchView}
        listRef={listRef}
        sectionRef={sectionRef}
        onSelectCategory={handleSelectCategory}
        onSelectView={handleSelectView}
        onCancelTransition={cancelActiveTransition}
        isLayoutTransitioning={isTransitioning}
        isScrollReady={isCategoryReady && isViewReady}
        announcement={announcement}
      />
    </ProjectPreviewProvider>
  );
}
