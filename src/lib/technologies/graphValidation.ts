import type {
  EcosystemRelationshipType,
  GraphValidationIssue,
  TechnologyGraphNode,
  TechnologyRelationshipDirection,
  TechnologyRelationshipRecord,
  TechnologyRelationshipScope,
} from "@/types/ecosystem";

const SUPPORTED_RELATIONSHIP_TYPES = new Set<EcosystemRelationshipType>([
  "used-together",
  "framework-of",
  "runtime-for",
  "integrates-with",
  "supports-capability",
  "used-in-project",
  "related-technology",
]);

const SUPPORTED_DIRECTIONS = new Set<TechnologyRelationshipDirection>(["undirected", "directed"]);
const SUPPORTED_SCOPES = new Set<TechnologyRelationshipScope>([
  "general-technical",
  "owner-verified",
]);

export interface ValidateTechnologyGraphInput {
  readonly nodes: readonly TechnologyGraphNode[];
  readonly relationships: readonly TechnologyRelationshipRecord[];
  readonly knownProjectIds?: ReadonlySet<string>;
  readonly knownCapabilityIds?: ReadonlySet<string>;
}

/**
 * Pure canonical validator for Technology Graph Nodes and Relationships
 * (Prompt 27 Section 12).
 */
export function validateTechnologyGraph(
  input: ValidateTechnologyGraphInput
): readonly GraphValidationIssue[] {
  const issues: GraphValidationIssue[] = [];
  const nodeIds = new Set<string>();
  const nodeSlugs = new Set<string>();

  for (const node of input.nodes) {
    if (nodeIds.has(node.id)) {
      issues.push({
        scope: "node",
        recordId: node.id,
        field: "id",
        message: `Duplicate graph node ID '${node.id}'.`,
        severity: "error",
      });
    }
    nodeIds.add(node.id);

    if (nodeSlugs.has(node.slug)) {
      issues.push({
        scope: "node",
        recordId: node.id,
        field: "slug",
        message: `Duplicate graph node slug '${node.slug}'.`,
        severity: "error",
      });
    }
    nodeSlugs.add(node.slug);

    if (!node.label.trim()) {
      issues.push({
        scope: "node",
        recordId: node.id,
        field: "label",
        message: "Graph node requires a non-empty label.",
        severity: "error",
      });
    }
  }

  const relIds = new Set<string>();
  const seenPairs = new Set<string>();

  for (const rel of input.relationships) {
    if (relIds.has(rel.id)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "id",
        message: `Duplicate relationship ID '${rel.id}'.`,
        severity: "error",
      });
    }
    relIds.add(rel.id);

    if (!nodeIds.has(rel.sourceId)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "sourceId",
        message: `Relationship references missing or unpublished source node '${rel.sourceId}'.`,
        severity: "error",
      });
    }

    if (!nodeIds.has(rel.targetId)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "targetId",
        message: `Relationship references missing or unpublished target node '${rel.targetId}'.`,
        severity: "error",
      });
    }

    if (rel.sourceId === rel.targetId) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "targetId",
        message: `Relationship '${rel.id}' cannot self-connect '${rel.sourceId}'.`,
        severity: "error",
      });
    }

    if (!SUPPORTED_RELATIONSHIP_TYPES.has(rel.relationshipType)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "relationshipType",
        message: `Unsupported relationship type '${rel.relationshipType}'.`,
        severity: "error",
      });
    }

    if (!SUPPORTED_DIRECTIONS.has(rel.direction)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "direction",
        message: `Unsupported direction '${rel.direction}'.`,
        severity: "error",
      });
    }

    if (!SUPPORTED_SCOPES.has(rel.scope)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "scope",
        message: `Unsupported relationship scope '${rel.scope}'.`,
        severity: "error",
      });
    }

    if (!rel.publicDescription.trim()) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "publicDescription",
        message: "Relationship requires a clear human-readable publicDescription.",
        severity: "error",
      });
    }

    if (rel.published && !rel.ownerApproved) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "ownerApproved",
        message: "Published relationship must be ownerApproved.",
        severity: "error",
      });
    }

    // Check duplicate equivalent edge
    const canonicalPairKey =
      rel.direction === "directed"
        ? `${rel.sourceId}->${rel.targetId}:${rel.relationshipType}`
        : `${[rel.sourceId, rel.targetId].sort().join("<->")}:${rel.relationshipType}`;
    if (seenPairs.has(canonicalPairKey)) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "sourceId",
        message: `Duplicate equivalent relationship '${canonicalPairKey}'.`,
        severity: "warning",
      });
    }
    seenPairs.add(canonicalPairKey);

    if (rel.relatedProjectIds && input.knownProjectIds) {
      for (const pid of rel.relatedProjectIds) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "relationship",
            recordId: rel.id,
            field: "relatedProjectIds",
            message: `Relationship references unknown or unpublished project '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }

    if (rel.relatedCapabilityIds && input.knownCapabilityIds) {
      for (const cid of rel.relatedCapabilityIds) {
        if (!input.knownCapabilityIds.has(cid)) {
          issues.push({
            scope: "relationship",
            recordId: rel.id,
            field: "relatedCapabilityIds",
            message: `Relationship references unknown or unpublished capability '${cid}'.`,
            severity: "warning",
          });
        }
      }
    }

    // Owner-verified `used-in-project` claims must link at least one valid project
    if (
      rel.relationshipType === "used-in-project" &&
      rel.scope === "owner-verified" &&
      (!rel.relatedProjectIds || rel.relatedProjectIds.length === 0)
    ) {
      issues.push({
        scope: "relationship",
        recordId: rel.id,
        field: "relatedProjectIds",
        message: "Owner-verified 'used-in-project' relationship must specify relatedProjectIds.",
        severity: "error",
      });
    }
  }

  return issues;
}
