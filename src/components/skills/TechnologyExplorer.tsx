"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { ProjectViewSwitcher } from "@/components/work/ProjectViewSwitcher";
import { ArrowUpRight, ICON_STROKE_WIDTH, X } from "@/components/ui/Icons";
import { skillsConfig, skillsMotionConfig, TECHNOLOGY_USAGE_LABELS } from "@/config/skills";
import { ensureGsapRegistered, gsap, refreshScrollTrigger } from "@/lib/animations";
import { ensureFlipRegistered, Flip } from "@/lib/animations/flip";
import {
  filterTechnologies,
  normalizeExplorerCategory,
  normalizeExplorerUsage,
  normalizeExplorerView,
} from "@/lib/technologies/selectors";
import type {
  PublishedTechnology,
  PublishedTechnologyCategory,
  SkillCategoryId,
  TechnologyExplorerView,
  TechnologyUsageStatus,
} from "@/types/technology";
import { cn } from "@/lib/utils";
import { TechnologyDetailsDrawer } from "./TechnologyDetailsDrawer";
import { TechnologyIcon } from "./TechnologyIcon";

export interface TechnologyExplorerProps {
  technologies: readonly PublishedTechnology[];
  categories: readonly PublishedTechnologyCategory[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  eyebrow?: string;
  headline?: string;
  supportingStatement?: string;
  /** Sync category/view/query to URL search params (true on /skills; false in dev playground) */
  syncUrl?: boolean;
  usageFilterEnabled?: boolean;
  detailsEnabled?: boolean;
  /** External request from FeaturedTechnologyStack to open a technology in the shared drawer */
  externalSelected?: { technology: PublishedTechnology; trigger: HTMLElement | null } | null;
  onClearExternalSelected?: () => void;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Interactive Technology Explorer with category filters, local alias-aware search,
 * optional qualitative usage filter, Grid/List GSAP Flip transitions, URL query sync,
 * polite result announcements, and accessible native `<dialog>` detail drawer
 * (Prompt 26 Sections 26–45 & 68–69).
 */
export function TechnologyExplorer({
  technologies,
  categories,
  sectionId = "technology-explorer",
  headingAs = "h2",
  eyebrow = skillsConfig.explorer.eyebrow,
  headline = skillsConfig.explorer.headline,
  supportingStatement = skillsConfig.explorer.supportingStatement,
  syncUrl = skillsConfig.explorer.urlStateEnabled,
  usageFilterEnabled = skillsConfig.explorer.usageFilterEnabled,
  detailsEnabled = skillsConfig.explorer.detailsEnabled,
  externalSelected = null,
  onClearExternalSelected,
  disableMotion = false,
  disableTransition = false,
  className,
}: TechnologyExplorerProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  const [activeCategory, setActiveCategory] = useState<"all" | SkillCategoryId>("all");
  const [activeUsage, setActiveUsage] = useState<"all" | TechnologyUsageStatus>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<TechnologyExplorerView>(
    skillsConfig.explorer.defaultView
  );
  const [selectedState, setSelectedState] = useState<{
    technology: PublishedTechnology;
    trigger: HTMLElement | null;
  } | null>(null);
  const [announcedSummary, setAnnouncedSummary] = useState("");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const activeFlipTweenRef = useRef<gsap.core.Timeline | null>(null);

  // Hydrate initial state from URL params on mount + support Browser Back/Forward (popstate)
  useEffect(() => {
    if (!syncUrl || typeof window === "undefined") return;

    const applyUrl = () => {
      const params = new URLSearchParams(window.location.search);
      setActiveCategory(normalizeExplorerCategory(params.get("category"), categories));
      setViewMode(normalizeExplorerView(params.get("view")));
      setActiveUsage(normalizeExplorerUsage(params.get("usage"), technologies));
      setSearchQuery(params.get("q") ?? "");
    };

    const frame = window.requestAnimationFrame(applyUrl);
    window.addEventListener("popstate", applyUrl);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("popstate", applyUrl);
    };
  }, [syncUrl, categories, technologies]);

  const updateUrlParams = useCallback(
    (
      next: {
        category: "all" | SkillCategoryId;
        view: TechnologyExplorerView;
        q: string;
        usage: "all" | TechnologyUsageStatus;
      },
      mode: "push" | "replace"
    ) => {
      if (!syncUrl || typeof window === "undefined") return;
      const url = new URL(window.location.href);
      if (next.category === "all") url.searchParams.delete("category");
      else url.searchParams.set("category", next.category);

      if (next.view === skillsConfig.explorer.defaultView) url.searchParams.delete("view");
      else url.searchParams.set("view", next.view);

      if (next.usage === "all") url.searchParams.delete("usage");
      else url.searchParams.set("usage", next.usage);

      const cleanQ = next.q.trim();
      if (!cleanQ) url.searchParams.delete("q");
      else url.searchParams.set("q", cleanQ);

      const nextUrl = `${url.pathname}${url.search}${url.hash}`;
      if (mode === "push") {
        window.history.pushState(null, "", nextUrl);
      } else {
        window.history.replaceState(null, "", nextUrl);
      }
    },
    [syncUrl]
  );

  // Compute available qualitative usage statuses (hide usage filter if < 2 meaningful statuses)
  const availableUsages = useMemo(() => {
    const order: TechnologyUsageStatus[] = [
      "primary",
      "regular",
      "project-based",
      "familiar",
      "exploring",
    ];
    return order
      .map((status) => ({
        status,
        label: TECHNOLOGY_USAGE_LABELS[status],
        count: technologies.filter((t) => t.usageStatus === status).length,
      }))
      .filter(
        (entry): entry is { status: TechnologyUsageStatus; label: string; count: number } =>
          Boolean(entry.label) && entry.count > 0
      );
  }, [technologies]);

  const showUsageFilter = usageFilterEnabled && availableUsages.length >= 2;

  const filteredTechnologies = useMemo(
    () =>
      filterTechnologies(technologies, {
        category: activeCategory,
        query: searchQuery,
        usage: showUsageFilter ? activeUsage : "all",
      }),
    [technologies, activeCategory, searchQuery, showUsageFilter, activeUsage]
  );

  // Debounced polite live-region update so rapid typing never spams screen readers
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAnnouncedSummary(
        `Showing ${filteredTechnologies.length} of ${technologies.length} ${
          technologies.length === 1 ? "technology" : "technologies"
        }`
      );
    }, 280);
    return () => window.clearTimeout(timer);
  }, [filteredTechnologies.length, technologies.length]);

  const captureFlipState = useCallback(() => {
    if (effectiveReduced || !containerRef.current) return;
    ensureGsapRegistered();
    ensureFlipRegistered();
    activeFlipTweenRef.current?.kill();
    activeFlipTweenRef.current = null;
    const targets = containerRef.current.querySelectorAll("[data-tech-flip-id]");
    if (targets.length > 0) {
      flipStateRef.current = Flip.getState(targets, { simple: true });
    }
  }, [effectiveReduced]);

  useLayoutEffect(() => {
    const state = flipStateRef.current;
    if (!state || effectiveReduced || !containerRef.current) {
      flipStateRef.current = null;
      return;
    }
    flipStateRef.current = null;
    ensureGsapRegistered();

    const tl = Flip.from(state, {
      duration:
        viewMode === "list"
          ? skillsMotionConfig.viewTransitionDuration
          : skillsMotionConfig.filterTransitionDuration,
      ease: "power3.inOut",
      stagger: 0.02,
      absolute: false,
      prune: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, scale: skillsMotionConfig.cardEnterScale, y: 12 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.4,
            ease: "power3.out",
            clearProps: "transform,opacity",
          }
        ),
      onComplete: () => {
        refreshScrollTrigger();
      },
    });
    activeFlipTweenRef.current = tl;
  }, [filteredTechnologies, viewMode, effectiveReduced]);

  useEffect(() => {
    return () => {
      ensureFlipRegistered();
      activeFlipTweenRef.current?.kill();
    };
  }, []);

  const handleCategoryChange = (nextCategory: "all" | SkillCategoryId) => {
    if (nextCategory === activeCategory) return;
    captureFlipState();
    setActiveCategory(nextCategory);
    updateUrlParams(
      { category: nextCategory, view: viewMode, q: searchQuery, usage: activeUsage },
      "push"
    );
  };

  const handleUsageChange = (nextUsage: "all" | TechnologyUsageStatus) => {
    if (nextUsage === activeUsage) return;
    captureFlipState();
    setActiveUsage(nextUsage);
    updateUrlParams(
      { category: activeCategory, view: viewMode, q: searchQuery, usage: nextUsage },
      "push"
    );
  };

  const handleViewChange = (nextView: TechnologyExplorerView) => {
    if (nextView === viewMode) return;
    captureFlipState();
    setViewMode(nextView);
    updateUrlParams(
      { category: activeCategory, view: nextView, q: searchQuery, usage: activeUsage },
      "push"
    );
  };

  const handleSearchChange = (nextQuery: string) => {
    setSearchQuery(nextQuery);
    updateUrlParams(
      { category: activeCategory, view: viewMode, q: nextQuery, usage: activeUsage },
      "replace"
    );
  };

  const handleResetAll = () => {
    captureFlipState();
    setActiveCategory("all");
    setActiveUsage("all");
    setSearchQuery("");
    updateUrlParams({ category: "all", view: viewMode, q: "", usage: "all" }, "push");
  };

  const activeDrawer = selectedState ?? externalSelected;

  const handleCloseDrawer = useCallback(() => {
    setSelectedState(null);
    onClearExternalSelected?.();
  }, [onClearExternalSelected]);

  const handleSelectPeer = useCallback(
    (peerId: string) => {
      const peer = technologies.find((t) => t.id === peerId);
      if (peer) {
        setSelectedState({
          technology: peer,
          trigger: activeDrawer?.trigger ?? searchInputRef.current,
        });
      }
    },
    [technologies, activeDrawer?.trigger]
  );

  if (!skillsConfig.explorer.enabled || technologies.length === 0) {
    return null;
  }

  const Heading = headingAs;
  const headingId = `${sectionId}-heading`;
  const searchId = `${sectionId}-search`;
  const hasActiveFilters =
    activeCategory !== "all" || activeUsage !== "all" || Boolean(searchQuery.trim());

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-technology-explorer=""
      aria-labelledby={headingId}
      className={cn("sk-explorer-section", className)}
    >
      <div className="about-container">
        <div className="sk-explorer-header">
          <div>
            <p className="sk-eyebrow">{eyebrow}</p>
            <Heading id={headingId} className="sk-section-heading">
              {headline}
            </Heading>
          </div>
          <p className="sk-section-supporting">{supportingStatement}</p>
        </div>

        {/* Explorer Toolbar: Category Pills + Search + View Switcher */}
        <div className="sk-explorer-toolbar">
          {skillsConfig.explorer.categoryFilterEnabled && categories.length > 0 ? (
            <div
              role="group"
              aria-label="Filter technologies by category"
              className="sk-filter-group"
              data-tech-category-filters=""
            >
              <button
                type="button"
                aria-pressed={activeCategory === "all"}
                data-active={activeCategory === "all" ? "true" : "false"}
                className="sk-filter-pill"
                onClick={() => handleCategoryChange("all")}
              >
                <span>All</span>
                <span className="sk-filter-count" aria-hidden="true">
                  {technologies.length}
                </span>
                <span className="sr-only">
                  {` (${technologies.length} ${technologies.length === 1 ? "technology" : "technologies"})`}
                </span>
              </button>

              {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={isActive}
                    data-active={isActive ? "true" : "false"}
                    data-category-filter={cat.id}
                    className="sk-filter-pill"
                    onClick={() => handleCategoryChange(cat.id)}
                  >
                    <span>{cat.shortTitle}</span>
                    <span className="sk-filter-count" aria-hidden="true">
                      {cat.count}
                    </span>
                    <span className="sr-only">
                      {` (${cat.count} ${cat.count === 1 ? "technology" : "technologies"})`}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="sk-toolbar-controls">
            {skillsConfig.explorer.searchEnabled ? (
              <div className="sk-search-wrap">
                <label htmlFor={searchId} className="sr-only">
                  Search technologies by name, alias, or category
                </label>
                <Search
                  className="sk-search-icon h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <input
                  ref={searchInputRef}
                  id={searchId}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Search technologies (e.g. TS, Postgres, Next)..."
                  autoComplete="off"
                  className="sk-search-input"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    className="sk-search-clear"
                    aria-label="Clear technology search"
                    onClick={() => {
                      handleSearchChange("");
                      searchInputRef.current?.focus();
                    }}
                  >
                    <X className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            ) : null}

            <div className="sk-view-switcher-wrap">
              <ProjectViewSwitcher
                activeView={viewMode}
                disableMotion={effectiveReduced}
                onSelectView={handleViewChange}
              />
            </div>
          </div>
        </div>

        {/* Optional Qualitative Usage Filter + Result Count Row */}
        <div className="sk-explorer-meta-bar">
          {showUsageFilter ? (
            <div role="group" aria-label="Filter by usage context" className="sk-usage-filters">
              <button
                type="button"
                aria-pressed={activeUsage === "all"}
                data-active={activeUsage === "all" ? "true" : "false"}
                className="sk-usage-chip"
                onClick={() => handleUsageChange("all")}
              >
                All usage
              </button>
              {availableUsages.map((entry) => (
                <button
                  key={entry.status}
                  type="button"
                  aria-pressed={activeUsage === entry.status}
                  data-active={activeUsage === entry.status ? "true" : "false"}
                  className="sk-usage-chip"
                  onClick={() => handleUsageChange(entry.status)}
                >
                  {entry.label} ({entry.count})
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}

          <div className="sk-result-meta">
            <p className="sk-result-count" data-tech-result-count="">
              Showing <strong>{filteredTechnologies.length}</strong> of {technologies.length}{" "}
              {technologies.length === 1 ? "technology" : "technologies"}
            </p>
            <span className="sr-only" aria-live="polite" aria-atomic="true">
              {announcedSummary}
            </span>
            {hasActiveFilters ? (
              <button type="button" className="sk-reset-link" onClick={handleResetAll}>
                Reset filters
              </button>
            ) : null}
          </div>
        </div>

        {/* Explorer Results Container (Grid or Editorial List) */}
        <div ref={containerRef} data-explorer-view={viewMode}>
          {filteredTechnologies.length === 0 ? (
            <div className="sk-empty-state" data-tech-empty-state="">
              <p className="sk-empty-title">No matching technologies.</p>
              <p className="sk-empty-desc">
                Try a different search keyword or reset your active filters.
              </p>
              <button type="button" className="sk-empty-reset-btn" onClick={handleResetAll}>
                Reset filters
              </button>
            </div>
          ) : viewMode === "grid" ? (
            <ul role="list" className="sk-tech-grid" data-tech-grid="">
              {filteredTechnologies.map((tech) => {
                const projectCount = tech.relatedProjects.length;
                const cardBody = (
                  <>
                    <div className="sk-card-top">
                      <TechnologyIcon
                        icon={tech.icon}
                        brandColor={tech.brandColor}
                        size="md"
                        surface="light"
                      />
                      {detailsEnabled ? (
                        <ArrowUpRight
                          className="sk-card-arrow h-4 w-4 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      ) : null}
                    </div>

                    <div className="sk-card-main">
                      <p className="sk-card-name">{tech.name}</p>
                      <p className="sk-card-cat">{tech.primaryCategoryTitle}</p>
                    </div>

                    <div className="sk-card-bottom">
                      {tech.usageLabel ? (
                        <span className="sk-card-usage">{tech.usageLabel}</span>
                      ) : null}
                      {projectCount > 0 ? (
                        <span className="sk-card-projects">
                          Used in {projectCount} {projectCount === 1 ? "project" : "projects"}
                        </span>
                      ) : null}
                    </div>
                  </>
                );

                return (
                  <li key={tech.id} data-tech-flip-id={tech.id} className="sk-tech-grid-item">
                    {detailsEnabled ? (
                      <CursorTarget
                        mode="project"
                        label="Details"
                        as="div"
                        disabled={effectiveReduced}
                      >
                        <button
                          type="button"
                          className="sk-tech-card sk-tech-card--interactive"
                          data-tech-card={tech.slug}
                          onClick={(e) =>
                            setSelectedState({ technology: tech, trigger: e.currentTarget })
                          }
                        >
                          {cardBody}
                          <span className="sr-only"> — View details</span>
                        </button>
                      </CursorTarget>
                    ) : (
                      <div className="sk-tech-card" data-tech-card={tech.slug}>
                        {cardBody}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <ul role="list" className="sk-tech-list" data-tech-list="">
              {filteredTechnologies.map((tech) => {
                const projectCount = tech.relatedProjects.length;
                const rowInner = (
                  <>
                    <span className="sk-list-left">
                      <TechnologyIcon
                        icon={tech.icon}
                        brandColor={tech.brandColor}
                        size="sm"
                        surface="light"
                      />
                      <span className="sk-list-name">{tech.name}</span>
                    </span>

                    <span className="sk-list-meta">
                      <span className="sk-list-cat">{tech.primaryCategoryTitle}</span>
                      {tech.usageLabel ? (
                        <span className="sk-list-usage">{tech.usageLabel}</span>
                      ) : null}
                      {projectCount > 0 ? (
                        <span className="sk-list-projects">
                          {projectCount} {projectCount === 1 ? "project" : "projects"}
                        </span>
                      ) : null}
                      {detailsEnabled ? (
                        <ArrowUpRight
                          className="sk-list-arrow h-4 w-4 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      ) : null}
                    </span>
                  </>
                );

                return (
                  <li key={tech.id} data-tech-flip-id={tech.id} className="sk-tech-list-item">
                    {detailsEnabled ? (
                      <CursorTarget
                        mode="project"
                        label="Details"
                        as="div"
                        disabled={effectiveReduced}
                      >
                        <button
                          type="button"
                          className="sk-tech-row sk-tech-row--interactive"
                          data-tech-row={tech.slug}
                          onClick={(e) =>
                            setSelectedState({ technology: tech, trigger: e.currentTarget })
                          }
                        >
                          {rowInner}
                          <span className="sr-only"> — View details</span>
                        </button>
                      </CursorTarget>
                    ) : (
                      <div className="sk-tech-row" data-tech-row={tech.slug}>
                        {rowInner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {detailsEnabled ? (
        <TechnologyDetailsDrawer
          technology={activeDrawer?.technology ?? null}
          triggerElement={activeDrawer?.trigger ?? null}
          fallbackFocusRef={searchInputRef}
          onClose={handleCloseDrawer}
          onSelectPeerTechnology={handleSelectPeer}
          disableMotion={effectiveReduced}
          disableTransition={disableTransition}
        />
      ) : null}
    </section>
  );
}
