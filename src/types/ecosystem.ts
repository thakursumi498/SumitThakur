import type {
  PublishedEngineeringCapability,
  PublishedTechnology,
  PublishedTechnologyCategory,
  SkillCategoryId,
  TechnologyIconSpec,
  TechnologyRelatedCredential,
  TechnologyRelatedExperience,
  TechnologyRelatedProject,
} from "./technology";

export type EcosystemViewMode = "orbit" | "connections" | "list";

export type TechnologyGraphEntityType =
  "technology" | "capability" | "category" | "project" | "identity";

export type EcosystemRelationshipType =
  | "used-together"
  | "framework-of"
  | "runtime-for"
  | "integrates-with"
  | "supports-capability"
  | "used-in-project"
  | "related-technology";

export type TechnologyRelationshipDirection = "undirected" | "directed";

/**
 * Differentiates accurate general technical relationships (e.g. Next.js is built on React)
 * from owner-verified project/production usage claims (Prompt 27 Sections 10–11).
 */
export type TechnologyRelationshipScope = "general-technical" | "owner-verified";

export interface TechnologyRelationshipRecord {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly relationshipType: EcosystemRelationshipType;
  readonly direction: TechnologyRelationshipDirection;
  readonly scope: TechnologyRelationshipScope;
  readonly publicDescription: string;
  readonly relatedProjectIds?: readonly string[];
  readonly relatedCapabilityIds?: readonly string[];
  readonly displayPriority?: number;
  readonly ownerApproved: boolean;
  readonly published: boolean;
  /** Strictly true ONLY for dev-only Section 90 playground fixtures */
  readonly devSpecimen?: boolean;
  /** Internal evidence note — NEVER exposed to client bundles */
  readonly privateNotes?: string;
}

export interface TechnologyGraphNode {
  readonly id: string;
  readonly entityId: string;
  readonly entityType: TechnologyGraphEntityType;
  readonly slug: string;
  readonly label: string;
  readonly shortName: string;
  readonly categoryId: SkillCategoryId;
  readonly categoryTitle: string;
  readonly categoryIds: readonly SkillCategoryId[];
  readonly icon: TechnologyIconSpec;
  readonly brandColor: string;
  readonly description: string;
  readonly approvedUsageContext?: string;
  readonly usageLabel?: string;
  readonly featured: boolean;
  readonly displayOrder: number;
  readonly preferredClusterId: SkillCategoryId;
  /** Presentation emphasis priority (1 | 2 | 3) — NEVER a proficiency score */
  readonly visualWeight: 1 | 2 | 3;
  readonly officialUrl?: string;
  readonly documentationUrl?: string;
  readonly relatedProjects: readonly TechnologyRelatedProject[];
  readonly relatedExperience: readonly TechnologyRelatedExperience[];
  readonly relatedCredentials: readonly TechnologyRelatedCredential[];
  readonly relatedCapabilityIds: readonly string[];
}

export interface PublishedTechnologyRelationship {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly relationshipType: EcosystemRelationshipType;
  readonly relationshipTypeLabel: string;
  readonly direction: TechnologyRelationshipDirection;
  readonly scope: TechnologyRelationshipScope;
  readonly publicDescription: string;
  readonly relatedProjectIds: readonly string[];
  readonly relatedCapabilityIds: readonly string[];
  readonly displayPriority: number;
}

export interface EcosystemProjectOption {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly href: string;
  readonly thumbnailSrc: string | null;
  readonly technologyIds: readonly string[];
}

export interface TechnologyGraphSummary {
  readonly totalNodes: number;
  readonly totalRelationships: number;
  readonly categoryCount: number;
  readonly projectCount: number;
  readonly capabilityCount: number;
}

export interface PublishedTechnologyGraphData {
  readonly nodes: readonly TechnologyGraphNode[];
  readonly relationships: readonly PublishedTechnologyRelationship[];
  readonly categories: readonly PublishedTechnologyCategory[];
  readonly projects: readonly EcosystemProjectOption[];
  readonly capabilities: readonly PublishedEngineeringCapability[];
  readonly technologiesById: Readonly<Record<string, PublishedTechnology>>;
  readonly summary: TechnologyGraphSummary;
  readonly hasVerifiedRelationships: boolean;
}

export interface GraphValidationIssue {
  readonly scope: "node" | "relationship";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export type EcosystemPauseReason =
  | "user"
  | "hover"
  | "focus"
  | "selection"
  | "offscreen"
  | "document-hidden"
  | "navigation-open"
  | "modal-open"
  | "route-transition"
  | "reduced-motion"
  | "mode-switch"
  | "non-orbit-mode";

export interface StageDimensions {
  readonly width: number;
  readonly height: number;
}

export interface OrbitRingSpec {
  readonly index: 0 | 1 | 2;
  readonly id: "inner" | "middle" | "outer";
  readonly label: string;
  readonly radiusFactor: number;
  readonly durationSec: number;
  readonly direction: 1 | -1;
}

export interface ComputedOrbitRing extends OrbitRingSpec {
  readonly radiusX: number;
  readonly radiusY: number;
  readonly circumference: number;
  readonly maxNodes: number;
}

export interface NodePosition2D {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

export interface OrbitNodePlacement extends NodePosition2D {
  readonly ringIndex: 0 | 1 | 2;
  readonly initialAngleRad: number;
  readonly radiusX: number;
  readonly radiusY: number;
  readonly direction: 1 | -1;
  readonly angularVelocityRadPerSec: number;
}

export interface ClusterAnchor {
  readonly categoryId: SkillCategoryId;
  readonly label: string;
  readonly shortLabel: string;
  readonly count: number;
  readonly cx: number;
  readonly cy: number;
  readonly labelX: number;
  readonly labelY: number;
}

export interface ClusterNodePlacement extends NodePosition2D {
  readonly categoryId: SkillCategoryId;
}

export interface ConnectionPathGeometry {
  readonly id: string;
  readonly sourceId: string;
  readonly targetId: string;
  readonly d: string;
  readonly startX: number;
  readonly startY: number;
  readonly controlX: number;
  readonly controlY: number;
  readonly endX: number;
  readonly endY: number;
  readonly approxLength: number;
}

export interface CollisionPair {
  readonly aId: string;
  readonly bId: string;
  readonly distance: number;
  readonly minRequiredDistance: number;
}
