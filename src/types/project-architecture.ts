import type { TechnologyId } from "@/config/technologies";

export type ArchitectureDiagramType =
  | "system-context"
  | "application"
  | "service-relationships"
  | "data-flow"
  | "ai-workflow"
  | "integration";

export type ArchitectureNodeType =
  | "user"
  | "client"
  | "frontend"
  | "backend"
  | "service"
  | "database"
  | "cache"
  | "queue"
  | "external-api"
  | "authentication"
  | "ai-service"
  | "storage"
  | "infrastructure";

export type ArchitectureRelationship = "request" | "data" | "dependency" | "async";
export type ArchitectureDirection = "forward" | "both" | "none";

export interface ArchitectureNode {
  id: string;
  label: string;
  type: ArchitectureNodeType;
  description: string;
  technologyIds?: readonly TechnologyId[];
  groupId?: string;
  /** One-based cell. Omit all positions for a single row of up to four nodes. */
  position?: { column: number; row: number };
}

export interface ArchitectureEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  direction: ArchitectureDirection;
  relationship: ArchitectureRelationship;
}

export interface ArchitectureDiagramModel {
  id: string;
  title: string;
  description?: string;
  diagramType: ArchitectureDiagramType;
  accessibleSummary: string;
  nodes: readonly ArchitectureNode[];
  edges: readonly ArchitectureEdge[];
  groups?: readonly { id: string; label: string; description?: string }[];
  annotations?: readonly string[];
  interactive?: boolean;
  animate?: boolean;
}
