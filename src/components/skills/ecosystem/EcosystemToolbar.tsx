"use client";

import { useId, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Search, X, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type {
  EcosystemProjectOption,
  EcosystemViewMode,
  TechnologyGraphNode,
} from "@/types/ecosystem";
import type {
  PublishedEngineeringCapability,
  PublishedTechnologyCategory,
  SkillCategoryId,
} from "@/types/technology";

export interface EcosystemToolbarProps {
  viewMode: EcosystemViewMode;
  onSelectViewMode: (mode: EcosystemViewMode) => void;
  categories: readonly PublishedTechnologyCategory[];
  selectedCategoryId: SkillCategoryId | "all";
  onSelectCategory: (categoryId: SkillCategoryId | "all") => void;
  projects: readonly EcosystemProjectOption[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string | null) => void;
  capabilities: readonly PublishedEngineeringCapability[];
  selectedCapabilityId: string | null;
  onSelectCapability: (capabilityId: string | null) => void;
  allNodes: readonly TechnologyGraphNode[];
  onQuickSelectTechnology: (technologyId: string) => void;
  isOrbitPausedByUser: boolean;
  onToggleUserPause: () => void;
  isReducedMotion: boolean;
  canReset: boolean;
  onResetView: () => void;
  totalNodes: number;
}

const VIEW_MODES: readonly { id: EcosystemViewMode; label: string }[] = [
  { id: "orbit", label: "Orbit" },
  { id: "connections", label: "Connections" },
  { id: "list", label: "List" },
];

/**
 * Interactive Ecosystem Toolbar (Prompt 27 Sections 24, 38, 39, 49, 52, 53, 54).
 *
 * Keeps all interactive visualization controls clearly separated above the moving
 * orbital stage so controls never shift, clip, or collide with nodes.
 */
export function EcosystemToolbar({
  viewMode,
  onSelectViewMode,
  categories,
  selectedCategoryId,
  onSelectCategory,
  projects,
  selectedProjectId,
  onSelectProject,
  capabilities,
  selectedCapabilityId,
  onSelectCapability,
  allNodes,
  onQuickSelectTechnology,
  isOrbitPausedByUser,
  onToggleUserPause,
  isReducedMotion,
  canReset,
  onResetView,
  totalNodes,
}: EcosystemToolbarProps) {
  const searchInputId = useId();
  const projectSelectId = useId();
  const capSelectId = useId();
  const [quickQuery, setQuickQuery] = useState("");

  const searchMatches = useMemo(() => {
    const q = quickQuery.trim().toLowerCase();
    if (!q) return [];
    return allNodes
      .filter(
        (n) =>
          n.label.toLowerCase().includes(q) ||
          n.shortName.toLowerCase().includes(q) ||
          n.categoryTitle.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [allNodes, quickQuery]);

  return (
    <div className="eco-toolbar" data-ecosystem-toolbar="">
      {/* Row 1: View Mode Switcher + Compact Finder + Motion & Reset Controls */}
      <div className="eco-toolbar-primary">
        <div role="group" aria-label="Visualization mode" className="eco-mode-switcher">
          {VIEW_MODES.map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                aria-pressed={active}
                data-active={active ? "true" : "false"}
                data-ecosystem-view-btn={mode.id}
                onClick={() => onSelectViewMode(mode.id)}
                className="eco-mode-btn"
              >
                {mode.label}
              </button>
            );
          })}
        </div>

        <div className="eco-toolbar-utilities">
          {/* Compact Ecosystem Node Finder */}
          <div className="eco-finder-wrap">
            <label htmlFor={searchInputId} className="sr-only">
              Find a technology in the ecosystem
            </label>
            <Search
              className="eco-finder-icon h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Find a technology..."
              autoComplete="off"
              className="eco-finder-input"
            />
            {quickQuery ? (
              <button
                type="button"
                aria-label="Clear ecosystem search"
                onClick={() => setQuickQuery("")}
                className="eco-finder-clear"
              >
                <X className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </button>
            ) : null}

            {quickQuery.trim().length > 0 ? (
              <div className="eco-finder-results" role="region" aria-label="Matching technologies">
                {searchMatches.length > 0 ? (
                  <ul role="list" className="eco-finder-list">
                    {searchMatches.map((node) => (
                      <li key={node.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onQuickSelectTechnology(node.id);
                            setQuickQuery("");
                          }}
                          className="eco-finder-option"
                        >
                          <span>{node.label}</span>
                          <span className="eco-finder-option-cat">{node.categoryTitle}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="eco-finder-empty">No matching node.</p>
                )}
              </div>
            ) : null}
          </div>

          {/* Orbit Motion Control (WCAG 2.2.2) */}
          {viewMode === "orbit" ? (
            <button
              type="button"
              onClick={onToggleUserPause}
              disabled={isReducedMotion}
              aria-pressed={isOrbitPausedByUser || isReducedMotion}
              data-ecosystem-motion-control=""
              className="eco-utility-btn"
            >
              {isReducedMotion ? (
                <>
                  <Pause
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Static (reduced motion)</span>
                </>
              ) : isOrbitPausedByUser ? (
                <>
                  <Play
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Resume motion</span>
                </>
              ) : (
                <>
                  <Pause
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span>Pause motion</span>
                </>
              )}
            </button>
          ) : null}

          {/* Reset View Control */}
          <button
            type="button"
            onClick={onResetView}
            disabled={!canReset}
            data-ecosystem-reset=""
            className="eco-utility-btn"
          >
            <RotateCcw
              className="h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>Reset view</span>
          </button>
        </div>
      </div>

      {/* Row 2: Category Focus Pills + Optional Project & Capability Focus Selectors */}
      <div className="eco-toolbar-secondary">
        {categories.length >= 2 ? (
          <div
            role="group"
            aria-label="Focus by technology category"
            className="eco-category-pills"
          >
            <button
              type="button"
              aria-pressed={selectedCategoryId === "all"}
              data-active={selectedCategoryId === "all" ? "true" : "false"}
              data-ecosystem-category="all"
              onClick={() => onSelectCategory("all")}
              className="eco-cat-pill"
            >
              <span>All</span>
              <span className="eco-cat-count" aria-hidden="true">
                {totalNodes}
              </span>
              <span className="sr-only">
                {` (${totalNodes} ${totalNodes === 1 ? "technology" : "technologies"})`}
              </span>
            </button>

            {categories.map((cat) => {
              const active = selectedCategoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  data-active={active ? "true" : "false"}
                  data-ecosystem-category={cat.id}
                  onClick={() => onSelectCategory(cat.id)}
                  className="eco-cat-pill"
                >
                  <span>{cat.shortTitle}</span>
                  <span className="eco-cat-count" aria-hidden="true">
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

        {projects.length > 0 || capabilities.length > 0 ? (
          <div className="eco-context-selects">
            {projects.length > 0 ? (
              <div className="eco-select-field">
                <label htmlFor={projectSelectId} className="eco-select-label">
                  Explore by project
                </label>
                <select
                  id={projectSelectId}
                  value={selectedProjectId ?? ""}
                  onChange={(e) => onSelectProject(e.target.value || null)}
                  data-ecosystem-project-select=""
                  className="eco-select"
                >
                  <option value="">All projects</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.technologyIds.length})
                    </option>
                  ))}
                </select>
              </div>
            ) : null}

            {capabilities.length > 0 ? (
              <div className="eco-select-field">
                <label htmlFor={capSelectId} className="eco-select-label">
                  Capability
                </label>
                <select
                  id={capSelectId}
                  value={selectedCapabilityId ?? ""}
                  onChange={(e) => onSelectCapability(e.target.value || null)}
                  data-ecosystem-capability-select=""
                  className="eco-select"
                >
                  <option value="">All capabilities</option>
                  {capabilities.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
