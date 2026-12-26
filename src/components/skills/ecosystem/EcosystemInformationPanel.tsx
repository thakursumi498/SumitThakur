"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH, X } from "@/components/ui/Icons";
import { ecosystemConfig, ecosystemMotionConfig } from "@/config/ecosystem";
import { ensureGsapRegistered, gsap } from "@/lib/animations";
import type {
  EcosystemProjectOption,
  PublishedTechnologyGraphData,
  PublishedTechnologyRelationship,
  TechnologyGraphNode,
} from "@/types/ecosystem";
import type { PublishedEngineeringCapability, PublishedTechnology } from "@/types/technology";
import { TechnologyIcon } from "../TechnologyIcon";

export interface EcosystemInformationPanelProps {
  graph: PublishedTechnologyGraphData;
  selectedNode: TechnologyGraphNode | null;
  selectedRelationships: readonly PublishedTechnologyRelationship[];
  focusedProject: EcosystemProjectOption | null;
  focusedCapability: PublishedEngineeringCapability | null;
  visibleNodeCount: number;
  visibleRelationshipCount: number;
  onSelectTechnology: (technologyId: string) => void;
  onOpenFullDetails?: (technology: PublishedTechnology, trigger: HTMLElement | null) => void;
  onExitProjectFocus: () => void;
  onExitCapabilityFocus: () => void;
  onResetView: () => void;
  disableMotion?: boolean;
  disableTransition?: boolean;
}

/**
 * Editorial Technology Information Panel (Prompt 27 Sections 43–48).
 *
 * Displays:
 * - Default overview with real derived graph counts.
 * - Selected technology metadata, explicit general-vs-owner-verified relationship
 *   explanations, clickable peer technology navigation, related published projects,
 *   and an optional button to open the reused `TechnologyDetailsDrawer`.
 * - Focused project or capability breakdown when Project / Capability Focus is active.
 */
export function EcosystemInformationPanel({
  graph,
  selectedNode,
  selectedRelationships,
  focusedProject,
  focusedCapability,
  visibleNodeCount,
  visibleRelationshipCount,
  onSelectTechnology,
  onOpenFullDetails,
  onExitProjectFocus,
  onExitCapabilityFocus,
  onResetView,
  disableMotion = false,
  disableTransition = false,
}: EcosystemInformationPanelProps) {
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  const panelKey = selectedNode
    ? `tech:${selectedNode.id}`
    : focusedProject
      ? `proj:${focusedProject.id}`
      : focusedCapability
        ? `cap:${focusedCapability.id}`
        : "default";

  useEffect(() => {
    const el = bodyRef.current;
    if (!el || effectiveReduced) return;

    ensureGsapRegistered();
    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { opacity: 0, y: ecosystemMotionConfig.informationPanelDisplacement },
      {
        opacity: 1,
        y: 0,
        duration: ecosystemMotionConfig.informationPanelDuration,
        ease: "power3.out",
        clearProps: "transform,opacity",
      }
    );

    return () => {
      gsap.killTweensOf(el);
    };
  }, [panelKey, effectiveReduced]);

  const nodesById = new Map(graph.nodes.map((n) => [n.id, n]));
  const capabilitiesById = new Map(graph.capabilities.map((c) => [c.id, c]));

  const liveAnnouncement = selectedNode
    ? `Selected ${selectedNode.label}, ${selectedNode.categoryTitle}. ${selectedRelationships.length} ${selectedRelationships.length === 1 ? "connection" : "connections"}.`
    : focusedProject
      ? `Focused on project ${focusedProject.title} with ${focusedProject.technologyIds.length} verified technologies.`
      : focusedCapability
        ? `Focused on capability ${focusedCapability.title}.`
        : "";

  return (
    <aside
      aria-label="Selected technology information"
      data-ecosystem-info-panel=""
      className="eco-info-panel"
    >
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </span>

      <div ref={bodyRef} key={panelKey} className="eco-info-body">
        {selectedNode ? (
          <>
            <div className="eco-info-top">
              <div className="eco-info-identity">
                <TechnologyIcon
                  icon={selectedNode.icon}
                  brandColor={selectedNode.brandColor}
                  size="md"
                  colorMode="brand"
                  surface="dark"
                />
                <div>
                  <p className="eco-info-eyebrow">{selectedNode.categoryTitle}</p>
                  <h3 className="eco-info-title">{selectedNode.label}</h3>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetView}
                aria-label={`Clear ${selectedNode.label} selection`}
                className="eco-info-clear-btn"
              >
                <X className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </button>
            </div>

            {selectedNode.usageLabel ? (
              <div className="eco-info-badges">
                <span className="eco-info-badge">{selectedNode.usageLabel}</span>
                {selectedNode.featured ? (
                  <span className="eco-info-badge eco-info-badge--accent">Featured stack</span>
                ) : null}
              </div>
            ) : null}

            <p className="eco-info-desc">{selectedNode.description}</p>

            {selectedNode.approvedUsageContext ? (
              <div className="eco-info-block">
                <p className="eco-info-block-label">Usage context</p>
                <p className="eco-info-block-copy">{selectedNode.approvedUsageContext}</p>
              </div>
            ) : null}

            {/* Verified Connections & Human-Readable Explanations */}
            <div className="eco-info-block">
              <p className="eco-info-block-label">
                Connected technologies ({selectedRelationships.length})
              </p>

              {selectedRelationships.length > 0 ? (
                <ul role="list" className="eco-rel-list">
                  {selectedRelationships.map((rel) => {
                    const peerId = rel.sourceId === selectedNode.id ? rel.targetId : rel.sourceId;
                    const peer = nodesById.get(peerId);
                    if (!peer) return null;

                    return (
                      <li key={rel.id} className="eco-rel-item">
                        <div className="eco-rel-item-head">
                          <button
                            type="button"
                            onClick={() => onSelectTechnology(peer.id)}
                            className="eco-peer-btn"
                          >
                            <TechnologyIcon
                              icon={peer.icon}
                              brandColor={peer.brandColor}
                              size="sm"
                              colorMode="brand"
                              surface="dark"
                            />
                            <span>{peer.label}</span>
                            <ArrowUpRight
                              className="h-3.5 w-3.5 shrink-0"
                              strokeWidth={ICON_STROKE_WIDTH}
                              aria-hidden="true"
                            />
                          </button>
                          <span className="eco-rel-type-pill">{rel.relationshipTypeLabel}</span>
                        </div>
                        <p className="eco-rel-desc">{rel.publicDescription}</p>
                        <p className="eco-rel-scope">
                          {rel.scope === "owner-verified"
                            ? "Verified in portfolio work"
                            : "General technical relationship"}
                        </p>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="eco-info-muted">
                  No direct verified connections listed for this node yet.
                </p>
              )}
            </div>

            {/* Related Published Projects */}
            {selectedNode.relatedProjects.length > 0 ? (
              <div className="eco-info-block">
                <p className="eco-info-block-label">
                  Related projects ({selectedNode.relatedProjects.length})
                </p>
                <ul role="list" className="eco-proj-links">
                  {selectedNode.relatedProjects.map((proj) => (
                    <li key={proj.id}>
                      <TransitionLink
                        href={proj.href}
                        transitionTitle={proj.title}
                        disableTransition={disableTransition}
                        className="eco-proj-link"
                      >
                        <span>
                          <span className="eco-proj-link-title">{proj.title}</span>
                          <span className="eco-proj-link-cat">{proj.category}</span>
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </TransitionLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Supporting Engineering Capabilities */}
            {selectedNode.relatedCapabilityIds.length > 0 ? (
              <div className="eco-info-block">
                <p className="eco-info-block-label">Engineering capabilities</p>
                <ul role="list" className="eco-cap-pills">
                  {selectedNode.relatedCapabilityIds.map((cid) => {
                    const cap = capabilitiesById.get(cid);
                    if (!cap) return null;
                    return (
                      <li key={cap.id} className="eco-cap-pill">
                        {cap.title}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            {/* Optional Full Details Drawer Action */}
            {onOpenFullDetails && graph.technologiesById[selectedNode.id] ? (
              <div className="eco-info-actions">
                <button
                  type="button"
                  onClick={(e) =>
                    onOpenFullDetails(graph.technologiesById[selectedNode.id]!, e.currentTarget)
                  }
                  className="eco-details-cta"
                >
                  <span>View technology details</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </button>
              </div>
            ) : null}
          </>
        ) : focusedProject ? (
          <>
            <div className="eco-info-top">
              <div>
                <p className="eco-info-eyebrow">Project focus · {focusedProject.category}</p>
                <h3 className="eco-info-title">{focusedProject.title}</h3>
              </div>
              <button
                type="button"
                onClick={onExitProjectFocus}
                aria-label="Exit project focus"
                className="eco-info-clear-btn"
              >
                <X className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </button>
            </div>

            <p className="eco-info-desc">
              Highlighting {focusedProject.technologyIds.length}{" "}
              {focusedProject.technologyIds.length === 1 ? "technology" : "technologies"} verified
              for {focusedProject.title}.
            </p>

            <div className="eco-info-block">
              <p className="eco-info-block-label">Verified stack</p>
              <div className="eco-peer-chip-grid">
                {focusedProject.technologyIds.map((tid) => {
                  const node = nodesById.get(tid);
                  if (!node) return null;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => onSelectTechnology(node.id)}
                      className="eco-peer-btn"
                    >
                      <TechnologyIcon
                        icon={node.icon}
                        brandColor={node.brandColor}
                        size="sm"
                        colorMode="brand"
                        surface="dark"
                      />
                      <span>{node.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="eco-info-actions">
              <TransitionLink
                href={focusedProject.href}
                transitionTitle={focusedProject.title}
                disableTransition={disableTransition}
                className="eco-details-cta"
              >
                <span>View case study</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
              <button type="button" onClick={onExitProjectFocus} className="eco-secondary-action">
                Exit project focus
              </button>
            </div>
          </>
        ) : focusedCapability ? (
          <>
            <div className="eco-info-top">
              <div>
                <p className="eco-info-eyebrow">Capability focus</p>
                <h3 className="eco-info-title">{focusedCapability.title}</h3>
              </div>
              <button
                type="button"
                onClick={onExitCapabilityFocus}
                aria-label="Exit capability focus"
                className="eco-info-clear-btn"
              >
                <X className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </button>
            </div>

            <p className="eco-info-desc">{focusedCapability.description}</p>

            <div className="eco-info-block">
              <p className="eco-info-block-label">
                Supporting technologies ({focusedCapability.technologies.length})
              </p>
              <div className="eco-peer-chip-grid">
                {focusedCapability.technologies.map((tech) => {
                  const node = nodesById.get(tech.id);
                  return (
                    <button
                      key={tech.id}
                      type="button"
                      onClick={() => onSelectTechnology(tech.id)}
                      className="eco-peer-btn"
                    >
                      {node ? (
                        <TechnologyIcon
                          icon={node.icon}
                          brandColor={node.brandColor}
                          size="sm"
                          colorMode="brand"
                          surface="dark"
                        />
                      ) : null}
                      <span>{tech.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {focusedCapability.relatedProjects.length > 0 ? (
              <div className="eco-info-block">
                <p className="eco-info-block-label">Related projects</p>
                <ul role="list" className="eco-proj-links">
                  {focusedCapability.relatedProjects.map((proj) => (
                    <li key={proj.id}>
                      <TransitionLink
                        href={proj.href}
                        transitionTitle={proj.title}
                        disableTransition={disableTransition}
                        className="eco-proj-link"
                      >
                        <span>
                          <span className="eco-proj-link-title">{proj.title}</span>
                          <span className="eco-proj-link-cat">{proj.category}</span>
                        </span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </TransitionLink>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="eco-info-actions">
              <button
                type="button"
                onClick={onExitCapabilityFocus}
                className="eco-secondary-action"
              >
                Exit capability focus
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="eco-info-eyebrow">Interactive Inspector</p>
            <h3 className="eco-info-title">{ecosystemConfig.panel.defaultHeading}</h3>
            <p className="eco-info-desc">{ecosystemConfig.panel.defaultDescription}</p>

            <dl className="eco-summary-grid">
              <div className="eco-summary-cell">
                <dt className="eco-summary-label">Visible nodes</dt>
                <dd className="eco-summary-val">{visibleNodeCount}</dd>
              </div>
              <div className="eco-summary-cell">
                <dt className="eco-summary-label">Verified edges</dt>
                <dd className="eco-summary-val">{visibleRelationshipCount}</dd>
              </div>
              <div className="eco-summary-cell">
                <dt className="eco-summary-label">Disciplines</dt>
                <dd className="eco-summary-val">{graph.summary.categoryCount}</dd>
              </div>
            </dl>

            <p className="eco-info-note">
              Relationships distinguish verified portfolio usage from accurate general technical
              pairings. Select any node to inspect its connections.
            </p>
          </>
        )}
      </div>
    </aside>
  );
}
