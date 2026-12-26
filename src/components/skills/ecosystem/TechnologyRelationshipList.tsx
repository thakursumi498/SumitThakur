"use client";

import { SKILL_CATEGORIES } from "@/config/technologies";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type {
  PublishedTechnologyGraphData,
  PublishedTechnologyRelationship,
  TechnologyGraphNode,
} from "@/types/ecosystem";
import type { PublishedTechnology, SkillCategoryId } from "@/types/technology";
import { TechnologyIcon } from "../TechnologyIcon";

export interface TechnologyRelationshipListProps {
  graph: PublishedTechnologyGraphData;
  visibleNodes: readonly TechnologyGraphNode[];
  visibleRelationships: readonly PublishedTechnologyRelationship[];
  selectedTechnologyId: string | null;
  highlightedNodeIds: ReadonlySet<string>;
  onSelectTechnology: (technologyId: string) => void;
  onOpenFullDetails?: (technology: PublishedTechnology, trigger: HTMLElement | null) => void;
  disableTransition?: boolean;
}

/**
 * Accessible Structured List Mode (Prompt 27 Section 42 & 72).
 *
 * Provides 100% equivalent technology, relationship, capability, and project
 * information without requiring spatial diagram interpretation or continuous motion.
 * Also serves as the default narrow-mobile view and clean SSR/no-JS content structure.
 */
export function TechnologyRelationshipList({
  graph,
  visibleNodes,
  visibleRelationships,
  selectedTechnologyId,
  highlightedNodeIds,
  onSelectTechnology,
  onOpenFullDetails,
  disableTransition = false,
}: TechnologyRelationshipListProps) {
  const nodesById = new Map(graph.nodes.map((n) => [n.id, n]));
  const capsById = new Map(graph.capabilities.map((c) => [c.id, c]));

  // Group visible nodes deterministically in canonical category order
  const grouped = new Map<SkillCategoryId, TechnologyGraphNode[]>();
  for (const cat of SKILL_CATEGORIES) grouped.set(cat.id, []);
  for (const node of visibleNodes) {
    const list = grouped.get(node.preferredClusterId) ?? [];
    list.push(node);
    grouped.set(node.preferredClusterId, list);
  }

  const activeGroups = SKILL_CATEGORIES.filter((cat) => (grouped.get(cat.id)?.length ?? 0) > 0);

  if (activeGroups.length === 0) {
    return (
      <div className="eco-list-empty" data-ecosystem-list-empty="">
        <p className="eco-info-title">No matching technologies in this focus.</p>
        <p className="eco-info-muted">Reset filters or choose another category to explore.</p>
      </div>
    );
  }

  const hasFocusHighlight = highlightedNodeIds.size > 0;

  return (
    <div className="eco-list-view" data-ecosystem-list="">
      {activeGroups.map((cat) => {
        const items = grouped.get(cat.id) ?? [];
        return (
          <div key={cat.id} className="eco-list-group">
            <div className="eco-list-group-header">
              <h3 className="eco-list-group-title">{cat.title}</h3>
              <span className="eco-list-group-count">
                {items.length} {items.length === 1 ? "technology" : "technologies"}
              </span>
            </div>

            <ul role="list" className="eco-list-rows">
              {items.map((node) => {
                const isSelected = selectedTechnologyId === node.id;
                const isDimmed =
                  hasFocusHighlight && !highlightedNodeIds.has(node.id) && !isSelected;

                const directEdges = visibleRelationships.filter(
                  (edge) => edge.sourceId === node.id || edge.targetId === node.id
                );

                return (
                  <li
                    key={node.id}
                    data-ecosystem-list-item={node.slug}
                    data-selected={isSelected ? "true" : "false"}
                    data-dimmed={isDimmed ? "true" : "false"}
                    className="eco-list-card"
                  >
                    <div className="eco-list-card-head">
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelectTechnology(node.id)}
                        className="eco-list-select-btn"
                      >
                        <TechnologyIcon
                          icon={node.icon}
                          brandColor={node.brandColor}
                          size="sm"
                          colorMode={isSelected ? "brand" : "monochrome"}
                          surface="dark"
                        />
                        <span className="eco-list-node-name">{node.label}</span>
                        {node.usageLabel ? (
                          <span className="eco-list-usage">{node.usageLabel}</span>
                        ) : null}
                      </button>

                      {onOpenFullDetails && graph.technologiesById[node.id] ? (
                        <button
                          type="button"
                          onClick={(e) =>
                            onOpenFullDetails(graph.technologiesById[node.id]!, e.currentTarget)
                          }
                          className="eco-list-details-link"
                        >
                          <span>Details</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 shrink-0"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        </button>
                      ) : null}
                    </div>

                    <p className="eco-list-desc">{node.description}</p>

                    {directEdges.length > 0 ? (
                      <div className="eco-list-relations">
                        <p className="eco-list-sublabel">Connections</p>
                        <ul role="list" className="eco-list-rel-items">
                          {directEdges.map((edge) => {
                            const peerId =
                              edge.sourceId === node.id ? edge.targetId : edge.sourceId;
                            const peer = nodesById.get(peerId);
                            if (!peer) return null;
                            return (
                              <li key={edge.id} className="eco-list-rel-row">
                                <button
                                  type="button"
                                  onClick={() => onSelectTechnology(peer.id)}
                                  className="eco-list-peer-link"
                                >
                                  {peer.label}
                                </button>
                                <span className="eco-list-rel-sep" aria-hidden="true">
                                  ·
                                </span>
                                <span className="eco-list-rel-copy">{edge.publicDescription}</span>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ) : null}

                    {node.relatedProjects.length > 0 || node.relatedCapabilityIds.length > 0 ? (
                      <div className="eco-list-footer">
                        {node.relatedProjects.map((proj) => (
                          <TransitionLink
                            key={proj.id}
                            href={proj.href}
                            transitionTitle={proj.title}
                            disableTransition={disableTransition}
                            className="eco-list-project-pill"
                          >
                            <span>{proj.title}</span>
                            <ArrowUpRight
                              className="h-3 w-3 shrink-0"
                              strokeWidth={ICON_STROKE_WIDTH}
                              aria-hidden="true"
                            />
                          </TransitionLink>
                        ))}
                        {node.relatedCapabilityIds.map((cid) => {
                          const cap = capsById.get(cid);
                          if (!cap) return null;
                          return (
                            <span key={cap.id} className="eco-list-cap-tag">
                              {cap.title}
                            </span>
                          );
                        })}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
