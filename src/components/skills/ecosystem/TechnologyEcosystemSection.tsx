"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TextReveal } from "@/components/animations";
import { AboutConclusionCurve } from "@/components/about/AboutConclusion";
import { ecosystemConfig, ecosystemMotionConfig } from "@/config/ecosystem";
import {
  getConnectedTechnologyIds,
  getTechnologyRelationships,
  getTechnologySubgraph,
  normalizeEcosystemViewParam,
  resolveDeepLinkedTechnologyId,
} from "@/lib/technologies/graphSelectors";
import type { EcosystemViewMode, PublishedTechnologyGraphData } from "@/types/ecosystem";
import type { PublishedTechnology, SkillCategoryId } from "@/types/technology";
import { cn } from "@/lib/utils";
import { EcosystemInformationPanel } from "./EcosystemInformationPanel";
import { EcosystemToolbar } from "./EcosystemToolbar";
import { TechnologyRelationshipList } from "./TechnologyRelationshipList";
import { TechnologySpatialCanvas } from "./TechnologySpatialCanvas";

export interface TechnologyEcosystemSectionProps {
  graph: PublishedTechnologyGraphData;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  initialViewMode?: EcosystemViewMode;
  initialTechnologySlug?: string | null;
  precedingSurface?: "light" | "off-white" | "none";
  onOpenTechnologyDetails?: (technology: PublishedTechnology, trigger: HTMLElement | null) => void;
  isExternalModalOpen?: boolean;
  readDeepLink?: boolean;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Complete Cinematic Interactive Technology Ecosystem Section (Prompt 27).
 *
 * - Dark Charcoal `#1C1D20` editorial section seamlessly bridged from light `/skills`
 *   explorer via reused `AboutConclusionCurve`.
 * - Coordinates Orbit, Connections, and Accessible List modes using a single canonical
 *   `PublishedTechnologyGraphData` payload.
 * - Omits rendering cleanly when fewer than `minimumNodesToRender` approved nodes exist
 *   so public `/skills` never ships an empty spatial diagram.
 * - Supports safe `?technology=<slug>#ecosystem` deep linking and responsive node limits
 *   without permanently hiding categories.
 */
export function TechnologyEcosystemSection({
  graph,
  sectionId = ecosystemConfig.sectionId,
  headingAs = "h2",
  initialViewMode,
  initialTechnologySlug = null,
  precedingSurface = "light",
  onOpenTechnologyDetails,
  isExternalModalOpen = false,
  readDeepLink = true,
  disableMotion = false,
  disableTransition = false,
  className,
}: TechnologyEcosystemSectionProps) {
  const { isReducedMotion, motionProfile, capabilities } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  // Default to accessible List mode on narrow mobile (`< 768px`), Orbit on tablet/desktop
  const [viewMode, setViewMode] = useState<EcosystemViewMode>(() => {
    if (initialViewMode) return initialViewMode;
    return ecosystemConfig.defaultDesktopView;
  });
  const [hasUserChosenView, setHasUserChosenView] = useState(Boolean(initialViewMode));
  const [selectedCategoryId, setSelectedCategoryId] = useState<SkillCategoryId | "all">("all");
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [selectedCapabilityId, setSelectedCapabilityId] = useState<string | null>(null);
  const [selectedTechnologyId, setSelectedTechnologyId] = useState<string | null>(() =>
    resolveDeepLinkedTechnologyId(graph, initialTechnologySlug)
  );
  const [isPausedByUser, setIsPausedByUser] = useState(false);

  // Switch initial mobile default cleanly once viewport capability resolves (unless user chose)
  useEffect(() => {
    if (hasUserChosenView) return;
    if (capabilities.isMobile) {
      const id = window.requestAnimationFrame(() => {
        setViewMode(ecosystemConfig.defaultMobileView);
      });
      return () => window.cancelAnimationFrame(id);
    }
    return undefined;
  }, [capabilities.isMobile, hasUserChosenView]);

  // Safely read optional `?technology=<slug>&ecosystemView=<mode>` deep link on mount
  useEffect(() => {
    if (!readDeepLink || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const techSlug = params.get("technology");
    const rawView = params.get("ecosystemView");
    const resolvedTechId = resolveDeepLinkedTechnologyId(graph, techSlug);

    if (!resolvedTechId && !rawView) return;

    const rafId = window.requestAnimationFrame(() => {
      if (resolvedTechId) {
        setSelectedTechnologyId(resolvedTechId);
      }
      if (rawView) {
        setViewMode(normalizeEcosystemViewParam(rawView, ecosystemConfig.defaultDesktopView));
        setHasUserChosenView(true);
      }
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [graph, readDeepLink]);

  // Responsive spatial node budget (complete collection remains accessible via category focus or List mode)
  const spatialMaxNodes = capabilities.isMobile
    ? ecosystemConfig.maximumMobileNodes
    : capabilities.isTablet
      ? ecosystemConfig.maximumTabletNodes
      : ecosystemConfig.maximumDesktopNodes;

  const subgraph = useMemo(
    () =>
      getTechnologySubgraph(graph, {
        categoryId: selectedCategoryId,
        projectId: selectedProjectId,
        capabilityId: selectedCapabilityId,
        maxNodes: viewMode === "list" ? undefined : spatialMaxNodes,
        preserveTechnologyId: selectedTechnologyId,
      }),
    [
      graph,
      selectedCategoryId,
      selectedProjectId,
      selectedCapabilityId,
      viewMode,
      spatialMaxNodes,
      selectedTechnologyId,
    ]
  );

  // Selected node must remain valid inside the currently visible subgraph
  const activeSelectedNode = useMemo(
    () =>
      selectedTechnologyId
        ? (subgraph.nodes.find((n) => n.id === selectedTechnologyId) ?? null)
        : null,
    [subgraph.nodes, selectedTechnologyId]
  );

  const selectedRelationships = useMemo(() => {
    if (!activeSelectedNode) return [];
    return getTechnologyRelationships(graph, activeSelectedNode.id);
  }, [graph, activeSelectedNode]);

  const connectedIds = useMemo(() => {
    if (!activeSelectedNode) return new Set<string>();
    return new Set(getConnectedTechnologyIds(graph, activeSelectedNode.id));
  }, [graph, activeSelectedNode]);

  const focusedProject = useMemo(
    () =>
      selectedProjectId ? (graph.projects.find((p) => p.id === selectedProjectId) ?? null) : null,
    [graph.projects, selectedProjectId]
  );

  const focusedCapability = useMemo(
    () =>
      selectedCapabilityId
        ? (graph.capabilities.find((c) => c.id === selectedCapabilityId) ?? null)
        : null,
    [graph.capabilities, selectedCapabilityId]
  );

  // Handlers
  const handleSelectViewMode = useCallback((next: EcosystemViewMode) => {
    setHasUserChosenView(true);
    setViewMode(next);
  }, []);

  const handleSelectTechnology = useCallback(
    (techId: string) => {
      // Clicking the already-selected node toggles selection off cleanly
      if (selectedTechnologyId === techId) {
        setSelectedTechnologyId(null);
        return;
      }

      // If jumping to a peer node outside current category focus, reveal it predictably
      const targetNode = graph.nodes.find((n) => n.id === techId);
      if (!targetNode) return;
      if (
        selectedCategoryId !== "all" &&
        targetNode.categoryId !== selectedCategoryId &&
        !targetNode.categoryIds.includes(selectedCategoryId)
      ) {
        setSelectedCategoryId("all");
      }
      setSelectedTechnologyId(techId);
    },
    [graph.nodes, selectedCategoryId, selectedTechnologyId]
  );

  const handleSelectCategory = useCallback(
    (categoryId: SkillCategoryId | "all") => {
      setSelectedCategoryId(categoryId);
      if (categoryId !== "all" && selectedTechnologyId) {
        const current = graph.nodes.find((n) => n.id === selectedTechnologyId);
        if (
          current &&
          current.categoryId !== categoryId &&
          !current.categoryIds.includes(categoryId)
        ) {
          setSelectedTechnologyId(null);
        }
      }
    },
    [graph.nodes, selectedTechnologyId]
  );

  const handleSelectProject = useCallback((projectId: string | null) => {
    setSelectedProjectId(projectId);
    if (projectId) {
      setSelectedCapabilityId(null);
      setSelectedTechnologyId(null);
      setSelectedCategoryId("all");
    }
  }, []);

  const handleSelectCapability = useCallback((capabilityId: string | null) => {
    setSelectedCapabilityId(capabilityId);
    if (capabilityId) {
      setSelectedProjectId(null);
      setSelectedTechnologyId(null);
      setSelectedCategoryId("all");
    }
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedTechnologyId(null);
    setSelectedProjectId(null);
    setSelectedCapabilityId(null);
    setSelectedCategoryId("all");
    // Preserves user-requested motion pause & reduced-motion preference (Section 54)
  }, []);

  // Omit rendering completely when fewer than minimumNodesToRender approved technologies exist
  if (!ecosystemConfig.enabled || graph.nodes.length < ecosystemConfig.minimumNodesToRender) {
    return null;
  }

  const canReset =
    activeSelectedNode !== null ||
    focusedProject !== null ||
    focusedCapability !== null ||
    selectedCategoryId !== "all";

  const hasActiveFocus =
    activeSelectedNode !== null || focusedProject !== null || focusedCapability !== null;

  const focusCenterLabel = focusedProject
    ? focusedProject.title
    : focusedCapability
      ? focusedCapability.title
      : null;

  const focusCenterEyebrow = focusedProject ? "Project" : focusedCapability ? "Capability" : null;

  const headingId = `${sectionId}-heading`;

  return (
    <section
      id={sectionId}
      data-surface="dark"
      data-header-theme="dark"
      data-technology-ecosystem=""
      aria-labelledby={headingId}
      className={cn("eco-section", className)}
    >
      {precedingSurface !== "none" ? (
        <AboutConclusionCurve
          precedingSurface={precedingSurface}
          disableMotion={effectiveReduced}
        />
      ) : null}

      <div className="about-container eco-inner">
        {/* Editorial Section Header */}
        <div className="eco-header">
          <div>
            <p className="eco-eyebrow">{ecosystemConfig.header.eyebrow}</p>
            <div id={headingId}>
              <TextReveal
                as={headingAs}
                className="eco-headline"
                duration={ecosystemMotionConfig.sectionHeadlineDuration}
                stagger={0.09}
                disabled={effectiveReduced}
              >
                {ecosystemConfig.header.headline}
              </TextReveal>
            </div>
          </div>
          <p className="eco-supporting">{ecosystemConfig.header.supportingDescription}</p>
        </div>

        {/* Visualization Controls Toolbar */}
        <EcosystemToolbar
          viewMode={viewMode}
          onSelectViewMode={handleSelectViewMode}
          categories={graph.categories}
          selectedCategoryId={selectedCategoryId}
          onSelectCategory={handleSelectCategory}
          projects={graph.projects}
          selectedProjectId={selectedProjectId}
          onSelectProject={handleSelectProject}
          capabilities={graph.capabilities}
          selectedCapabilityId={selectedCapabilityId}
          onSelectCapability={handleSelectCapability}
          allNodes={graph.nodes}
          onQuickSelectTechnology={handleSelectTechnology}
          isOrbitPausedByUser={isPausedByUser}
          onToggleUserPause={() => setIsPausedByUser((prev) => !prev)}
          isReducedMotion={effectiveReduced}
          canReset={canReset}
          onResetView={handleResetView}
          totalNodes={graph.nodes.length}
        />

        {/* Subtle Disclosure if Missing Verified Relationships or Viewport Node Cap Active */}
        {!graph.hasVerifiedRelationships ? (
          <p className="eco-status-note" data-ecosystem-no-relationships="">
            Grouped by canonical engineering discipline. Direct relationship edges appear once
            verified pairings are published.
          </p>
        ) : subgraph.isTruncated ? (
          <p className="eco-status-note">
            Showing {subgraph.nodes.length} of {subgraph.totalMatchingNodes} technologies in spatial
            view. Filter by category or switch to{" "}
            <button
              type="button"
              onClick={() => handleSelectViewMode("list")}
              className="eco-inline-link"
            >
              List mode
            </button>{" "}
            to inspect every node.
          </p>
        ) : null}

        {/* Main Ecosystem Workspace: Spatial Stage or List + Editorial Information Panel */}
        <div className="eco-workspace" data-workspace-mode={viewMode}>
          <div className="eco-main-canvas">
            {viewMode === "list" ? (
              <TechnologyRelationshipList
                graph={graph}
                visibleNodes={subgraph.nodes}
                visibleRelationships={subgraph.relationships}
                selectedTechnologyId={activeSelectedNode?.id ?? null}
                highlightedNodeIds={subgraph.highlightedNodeIds}
                onSelectTechnology={handleSelectTechnology}
                onOpenFullDetails={onOpenTechnologyDetails}
                disableTransition={disableTransition}
              />
            ) : (
              <TechnologySpatialCanvas
                mode={viewMode}
                nodes={subgraph.nodes}
                relationships={subgraph.relationships}
                selectedTechnologyId={activeSelectedNode?.id ?? null}
                connectedIds={connectedIds}
                highlightedNodeIds={subgraph.highlightedNodeIds}
                focusCenterLabel={focusCenterLabel}
                focusCenterEyebrow={focusCenterEyebrow}
                hasActiveFocus={hasActiveFocus}
                isPausedByUser={isPausedByUser}
                isModalOpen={isExternalModalOpen}
                disableMotion={effectiveReduced}
                onSelectTechnology={handleSelectTechnology}
                onResetFocus={handleResetView}
              />
            )}
          </div>

          <EcosystemInformationPanel
            graph={graph}
            selectedNode={activeSelectedNode}
            selectedRelationships={selectedRelationships}
            focusedProject={focusedProject}
            focusedCapability={focusedCapability}
            visibleNodeCount={subgraph.nodes.length}
            visibleRelationshipCount={subgraph.relationships.length}
            onSelectTechnology={handleSelectTechnology}
            onOpenFullDetails={onOpenTechnologyDetails}
            onExitProjectFocus={() => setSelectedProjectId(null)}
            onExitCapabilityFocus={() => setSelectedCapabilityId(null)}
            onResetView={handleResetView}
            disableMotion={effectiveReduced}
            disableTransition={disableTransition}
          />
        </div>
      </div>
    </section>
  );
}
