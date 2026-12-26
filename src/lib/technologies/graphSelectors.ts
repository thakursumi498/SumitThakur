import { RELATIONSHIP_TYPE_LABELS } from "@/config/ecosystem";
import type {
  EcosystemPauseReason,
  EcosystemProjectOption,
  EcosystemViewMode,
  PublishedTechnologyGraphData,
  PublishedTechnologyRelationship,
  TechnologyGraphNode,
  TechnologyGraphSummary,
  TechnologyRelationshipRecord,
} from "@/types/ecosystem";
import type {
  PublishedSkillsPageData,
  PublishedTechnology,
  SkillCategoryId,
} from "@/types/technology";

const VALID_VIEWS = new Set<EcosystemViewMode>(["orbit", "connections", "list"]);

function compareNodes(a: TechnologyGraphNode, b: TechnologyGraphNode): number {
  if (a.featured !== b.featured) return a.featured ? -1 : 1;
  if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
  const labelCmp = a.label.localeCompare(b.label);
  if (labelCmp !== 0) return labelCmp;
  return a.id.localeCompare(b.id);
}

function compareEdges(
  a: PublishedTechnologyRelationship,
  b: PublishedTechnologyRelationship
): number {
  if (a.displayPriority !== b.displayPriority) return a.displayPriority - b.displayPriority;
  if (a.scope !== b.scope) return a.scope === "owner-verified" ? -1 : 1;
  return a.id.localeCompare(b.id);
}

function deriveVisualWeight(tech: PublishedTechnology): 1 | 2 | 3 {
  if (tech.featured && tech.usageStatus === "primary") return 3;
  if (tech.featured || tech.usageStatus === "primary" || tech.usageStatus === "regular") return 2;
  return 1;
}

export interface BuildTechnologyGraphInput {
  readonly skillsData: PublishedSkillsPageData;
  readonly relationships: readonly TechnologyRelationshipRecord[];
  readonly allowDevSpecimens?: boolean;
}

/**
 * Pure canonical Technology Graph builder (Prompt 27 Section 13).
 *
 * Reuses the already-sanitized `PublishedSkillsPageData` so graph nodes,
 * icons, categories, projects, and capabilities NEVER duplicate the registry.
 */
export function getTechnologyGraph(input: BuildTechnologyGraphInput): PublishedTechnologyGraphData {
  const { skillsData, relationships, allowDevSpecimens = false } = input;

  // Map capability IDs per technology from published capabilities
  const capabilitiesByTechId = new Map<string, string[]>();
  const publishedCapabilityIds = new Set<string>();
  for (const cap of skillsData.capabilities) {
    publishedCapabilityIds.add(cap.id);
    for (const tech of cap.technologies) {
      const list = capabilitiesByTechId.get(tech.id) ?? [];
      if (!list.includes(cap.id)) list.push(cap.id);
      capabilitiesByTechId.set(tech.id, list);
    }
  }

  // Build deterministic nodes from published technologies
  const technologiesById: Record<string, PublishedTechnology> = {};
  const projectOptionsMap = new Map<
    string,
    {
      id: string;
      slug: string;
      title: string;
      category: string;
      href: string;
      thumbnailSrc: string | null;
      techIds: Set<string>;
    }
  >();

  const nodes: TechnologyGraphNode[] = skillsData.technologies
    .map((tech): TechnologyGraphNode => {
      technologiesById[tech.id] = tech;

      for (const proj of tech.relatedProjects) {
        const existing = projectOptionsMap.get(proj.id);
        if (existing) {
          existing.techIds.add(tech.id);
        } else {
          projectOptionsMap.set(proj.id, {
            id: proj.id,
            slug: proj.slug,
            title: proj.title,
            category: proj.category,
            href: proj.href,
            thumbnailSrc: proj.thumbnailSrc ?? null,
            techIds: new Set<string>([tech.id]),
          });
        }
      }

      return {
        id: tech.id,
        entityId: tech.id,
        entityType: "technology",
        slug: tech.slug,
        label: tech.name,
        shortName: tech.shortName,
        categoryId: tech.primaryCategoryId,
        categoryTitle: tech.primaryCategoryTitle,
        categoryIds: tech.categoryIds,
        icon: tech.icon,
        brandColor: tech.brandColor,
        description: tech.description,
        approvedUsageContext: tech.experienceContext,
        usageLabel: tech.usageLabel ?? undefined,
        featured: tech.featured,
        displayOrder: tech.displayOrder,
        preferredClusterId: tech.primaryCategoryId,
        visualWeight: deriveVisualWeight(tech),
        officialUrl: tech.officialUrl ?? undefined,
        documentationUrl: tech.documentationUrl ?? undefined,
        relatedProjects: tech.relatedProjects,
        relatedExperience: tech.relatedExperiences,
        relatedCredentials: tech.relatedCredentials,
        relatedCapabilityIds: capabilitiesByTechId.get(tech.id) ?? [],
      };
    })
    .sort(compareNodes);

  const validNodeIds = new Set(nodes.map((n) => n.id));
  const validProjectIds = new Set(projectOptionsMap.keys());

  // Sanitize & deduplicate published relationships
  const seenEdgeKeys = new Set<string>();
  const publishedEdges: PublishedTechnologyRelationship[] = [];

  for (const rel of relationships) {
    if (!rel.published || !rel.ownerApproved) continue;
    if (!allowDevSpecimens && rel.devSpecimen) continue;
    if (rel.sourceId === rel.targetId) continue;
    if (!validNodeIds.has(rel.sourceId) || !validNodeIds.has(rel.targetId)) continue;
    if (!rel.publicDescription.trim()) continue;

    const dedupeKey =
      rel.direction === "directed"
        ? `${rel.sourceId}->${rel.targetId}:${rel.relationshipType}`
        : `${[rel.sourceId, rel.targetId].sort().join("<->")}:${rel.relationshipType}`;
    if (seenEdgeKeys.has(dedupeKey)) continue;
    seenEdgeKeys.add(dedupeKey);

    const filteredProjectIds = (rel.relatedProjectIds ?? []).filter((pid) =>
      validProjectIds.has(pid)
    );
    const filteredCapabilityIds = (rel.relatedCapabilityIds ?? []).filter((cid) =>
      publishedCapabilityIds.has(cid)
    );

    publishedEdges.push({
      id: rel.id,
      sourceId: rel.sourceId,
      targetId: rel.targetId,
      relationshipType: rel.relationshipType,
      relationshipTypeLabel: RELATIONSHIP_TYPE_LABELS[rel.relationshipType],
      direction: rel.direction,
      scope: rel.scope,
      publicDescription: rel.publicDescription,
      relatedProjectIds: filteredProjectIds,
      relatedCapabilityIds: filteredCapabilityIds,
      displayPriority: rel.displayPriority ?? 50,
    });
  }

  publishedEdges.sort(compareEdges);

  const projects: EcosystemProjectOption[] = Array.from(projectOptionsMap.values())
    .map((p) => ({
      id: p.id,
      slug: p.slug,
      title: p.title,
      category: p.category,
      href: p.href,
      thumbnailSrc: p.thumbnailSrc,
      technologyIds: Array.from(p.techIds).sort(),
    }))
    .sort((a, b) => a.title.localeCompare(b.title));

  const summary: TechnologyGraphSummary = {
    totalNodes: nodes.length,
    totalRelationships: publishedEdges.length,
    categoryCount: skillsData.categories.length,
    projectCount: projects.length,
    capabilityCount: skillsData.capabilities.length,
  };

  return {
    nodes,
    relationships: publishedEdges,
    categories: skillsData.categories,
    projects,
    capabilities: skillsData.capabilities,
    technologiesById,
    summary,
    hasVerifiedRelationships: publishedEdges.length > 0,
  };
}

export function getPublishedGraphNodes(
  graph: PublishedTechnologyGraphData
): readonly TechnologyGraphNode[] {
  return [...graph.nodes];
}

export function getPublishedGraphEdges(
  graph: PublishedTechnologyGraphData
): readonly PublishedTechnologyRelationship[] {
  return [...graph.relationships];
}

export function getFeaturedGraphNodes(
  graph: PublishedTechnologyGraphData
): readonly TechnologyGraphNode[] {
  return graph.nodes.filter((n) => n.featured);
}

export function getTechnologyRelationships(
  graph: PublishedTechnologyGraphData,
  technologyId: string
): readonly PublishedTechnologyRelationship[] {
  return graph.relationships.filter(
    (edge) => edge.sourceId === technologyId || edge.targetId === technologyId
  );
}

export function getConnectedTechnologyIds(
  graph: PublishedTechnologyGraphData,
  technologyId: string
): readonly string[] {
  const connected = new Set<string>();
  for (const edge of graph.relationships) {
    if (edge.sourceId === technologyId) connected.add(edge.targetId);
    else if (edge.targetId === technologyId) connected.add(edge.sourceId);
  }
  return graph.nodes.filter((n) => connected.has(n.id)).map((n) => n.id);
}

export function getTechnologyNeighbors(
  graph: PublishedTechnologyGraphData,
  technologyId: string
): readonly TechnologyGraphNode[] {
  const neighborIds = new Set(getConnectedTechnologyIds(graph, technologyId));
  return graph.nodes.filter((n) => neighborIds.has(n.id));
}

export function getRelationshipsByCategory(
  graph: PublishedTechnologyGraphData,
  categoryId: SkillCategoryId
): readonly PublishedTechnologyRelationship[] {
  const inCat = new Set(
    graph.nodes
      .filter((n) => n.categoryId === categoryId || n.categoryIds.includes(categoryId))
      .map((n) => n.id)
  );
  return graph.relationships.filter((edge) => inCat.has(edge.sourceId) || inCat.has(edge.targetId));
}

export function getRelationshipsByProject(
  graph: PublishedTechnologyGraphData,
  projectId: string
): readonly PublishedTechnologyRelationship[] {
  const project = graph.projects.find((p) => p.id === projectId || p.slug === projectId);
  const projectTechIds = new Set(project?.technologyIds ?? []);
  return graph.relationships.filter(
    (edge) =>
      edge.relatedProjectIds.includes(project?.id ?? projectId) ||
      (projectTechIds.has(edge.sourceId) && projectTechIds.has(edge.targetId))
  );
}

export function getRelationshipsByCapability(
  graph: PublishedTechnologyGraphData,
  capabilityId: string
): readonly PublishedTechnologyRelationship[] {
  const cap = graph.capabilities.find((c) => c.id === capabilityId || c.slug === capabilityId);
  const capTechIds = new Set(cap?.technologies.map((t) => t.id) ?? []);
  return graph.relationships.filter(
    (edge) =>
      edge.relatedCapabilityIds.includes(cap?.id ?? capabilityId) ||
      (capTechIds.has(edge.sourceId) && capTechIds.has(edge.targetId))
  );
}

export interface TechnologySubgraphFilter {
  readonly categoryId?: SkillCategoryId | "all" | null;
  readonly projectId?: string | null;
  readonly capabilityId?: string | null;
  readonly maxNodes?: number;
  readonly preserveTechnologyId?: string | null;
}

export interface TechnologySubgraphResult {
  readonly nodes: readonly TechnologyGraphNode[];
  readonly highlightedNodeIds: ReadonlySet<string>;
  readonly relationships: readonly PublishedTechnologyRelationship[];
  readonly totalMatchingNodes: number;
  readonly isTruncated: boolean;
}

/**
 * Computes a deterministic visible subgraph while preserving valid focus/selection
 * and respecting viewport node limits without permanently hiding categories.
 */
export function getTechnologySubgraph(
  graph: PublishedTechnologyGraphData,
  filter: TechnologySubgraphFilter = {}
): TechnologySubgraphResult {
  const { categoryId, projectId, capabilityId, maxNodes, preserveTechnologyId } = filter;

  let matchingNodes = [...graph.nodes];

  if (categoryId && categoryId !== "all") {
    matchingNodes = matchingNodes.filter(
      (n) => n.categoryId === categoryId || n.categoryIds.includes(categoryId)
    );
  }

  const totalMatchingNodes = matchingNodes.length;
  let visibleNodes = matchingNodes;
  let isTruncated = false;

  if (typeof maxNodes === "number" && maxNodes > 0 && matchingNodes.length > maxNodes) {
    visibleNodes = matchingNodes.slice(0, maxNodes);
    isTruncated = true;
    if (preserveTechnologyId && !visibleNodes.some((n) => n.id === preserveTechnologyId)) {
      const preserved = matchingNodes.find((n) => n.id === preserveTechnologyId);
      if (preserved) {
        visibleNodes = [...visibleNodes.slice(0, maxNodes - 1), preserved];
      }
    }
  }

  const visibleIds = new Set(visibleNodes.map((n) => n.id));

  // Derive emphasized set when project or capability focus is active
  const highlightedNodeIds = new Set<string>();
  if (projectId) {
    const project = graph.projects.find((p) => p.id === projectId || p.slug === projectId);
    for (const tid of project?.technologyIds ?? []) {
      if (visibleIds.has(tid)) highlightedNodeIds.add(tid);
    }
  } else if (capabilityId) {
    const cap = graph.capabilities.find((c) => c.id === capabilityId || c.slug === capabilityId);
    for (const tech of cap?.technologies ?? []) {
      if (visibleIds.has(tech.id)) highlightedNodeIds.add(tech.id);
    }
  }

  const visibleRelationships = graph.relationships.filter(
    (edge) => visibleIds.has(edge.sourceId) && visibleIds.has(edge.targetId)
  );

  return {
    nodes: visibleNodes,
    highlightedNodeIds,
    relationships: visibleRelationships,
    totalMatchingNodes,
    isTruncated,
  };
}

export function getTechnologyGraphSummary(
  graph: PublishedTechnologyGraphData
): TechnologyGraphSummary {
  return graph.summary;
}

export function normalizeEcosystemViewParam(
  raw: string | null | undefined,
  fallback: EcosystemViewMode = "orbit"
): EcosystemViewMode {
  if (!raw) return fallback;
  const norm = raw.trim().toLowerCase() as EcosystemViewMode;
  return VALID_VIEWS.has(norm) ? norm : fallback;
}

/**
 * Safely resolves `?technology=<slug>` deep links against published graph nodes only.
 */
export function resolveDeepLinkedTechnologyId(
  graph: PublishedTechnologyGraphData,
  rawSlug: string | null | undefined
): string | null {
  if (!rawSlug) return null;
  const norm = rawSlug.trim().toLowerCase();
  if (!norm) return null;
  const match = graph.nodes.find(
    (n) => n.slug.toLowerCase() === norm || n.id.toLowerCase() === norm
  );
  return match ? match.id : null;
}

export interface PauseStateInputs {
  readonly pausedByUser: boolean;
  readonly isHovered: boolean;
  readonly isFocused: boolean;
  readonly hasSelection: boolean;
  readonly isOffscreen: boolean;
  readonly isDocumentHidden: boolean;
  readonly isNavigationOpen: boolean;
  readonly isModalOpen: boolean;
  readonly isRouteTransitioning: boolean;
  readonly isReducedMotion: boolean;
  readonly isModeSwitching: boolean;
  readonly viewMode: EcosystemViewMode;
}

/**
 * Explicit pause-reason resolver (Prompt 27 Section 23 & 56).
 * Never collapses pause causes into a fragile single boolean.
 */
export function resolveActivePauseReasons(
  state: PauseStateInputs
): readonly EcosystemPauseReason[] {
  const reasons: EcosystemPauseReason[] = [];
  if (state.isRouteTransitioning) reasons.push("route-transition");
  if (state.isNavigationOpen) reasons.push("navigation-open");
  if (state.isModalOpen) reasons.push("modal-open");
  if (state.isReducedMotion) reasons.push("reduced-motion");
  if (state.pausedByUser) reasons.push("user");
  if (state.viewMode !== "orbit") reasons.push("non-orbit-mode");
  if (state.isModeSwitching) reasons.push("mode-switch");
  if (state.isDocumentHidden) reasons.push("document-hidden");
  if (state.isOffscreen) reasons.push("offscreen");
  if (state.isFocused) reasons.push("focus");
  if (state.hasSelection) reasons.push("selection");
  if (state.isHovered) reasons.push("hover");
  return reasons;
}

export function shouldOrbitRun(reasons: readonly EcosystemPauseReason[]): boolean {
  return reasons.length === 0;
}
