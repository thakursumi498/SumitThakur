import type {
  PublishedServiceCapability,
  PublishedServiceProject,
  PublishedServiceTechnology,
  ServiceDeliverableTier,
} from "./service";

export type ProcessPublicationStatus = "draft" | "pending-approval" | "published" | "archived";

export type ProcessActivityTier = ServiceDeliverableTier;

export interface ProcessActivity {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly tier: ProcessActivityTier;
  readonly relatedCapabilityIds?: readonly string[];
  readonly optional?: boolean;
  readonly scopeNotes?: string;
}

export interface ProcessDeliverable {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly tier: ServiceDeliverableTier;
  readonly format?: string;
  readonly optional?: boolean;
  readonly approvalRequired?: boolean;
  readonly relatedServiceIds?: readonly string[];
}

export interface ProcessVisualNode {
  readonly id: string;
  readonly label: string;
  readonly detail?: string;
  readonly accent?: boolean;
}

export interface ProcessVisualConnection {
  readonly from: string;
  readonly to: string;
  readonly label?: string;
  readonly feedback?: boolean;
}

interface ProcessVisualBase {
  readonly id: string;
  readonly accessibleSummary: string;
  readonly caption?: string;
  readonly isIllustrative: boolean;
  readonly publicationStatus: ProcessPublicationStatus;
  readonly theme?: "dark" | "light";
  readonly relatedProjectId?: string;
  readonly devSpecimen?: boolean;
}

export interface DiscoveryMapVisual extends ProcessVisualBase {
  readonly type: "discovery-map";
  readonly centerLabel: string;
  readonly centerDetail?: string;
  readonly nodes: readonly ProcessVisualNode[];
  readonly connections?: readonly ProcessVisualConnection[];
}

export interface RequirementsDocumentVisual extends ProcessVisualBase {
  readonly type: "requirements-document";
  readonly documentTitle: string;
  readonly groups: readonly {
    readonly id: string;
    readonly label: string;
    readonly priority: "core" | "supporting" | "future";
    readonly items: readonly string[];
  }[];
  readonly planOutcomeLabel: string;
}

export interface WireframeCompositionVisual extends ProcessVisualBase {
  readonly type: "wireframe-composition";
  readonly stages: readonly {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
  }[];
}

export interface ArchitectureDiagramVisual extends ProcessVisualBase {
  readonly type: "architecture-diagram";
  readonly nodes: readonly ProcessVisualNode[];
  readonly connections: readonly ProcessVisualConnection[];
  readonly integrationNote?: string;
}

export interface EngineeringWorkflowVisual extends ProcessVisualBase {
  readonly type: "engineering-workflow";
  readonly nodes: readonly ProcessVisualNode[];
  readonly connections?: readonly ProcessVisualConnection[];
}

export interface TestingWorkflowVisual extends ProcessVisualBase {
  readonly type: "testing-workflow";
  readonly areas: readonly {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
  }[];
  readonly feedbackLoopLabel: string;
}

export interface DeliveryWorkflowVisual extends ProcessVisualBase {
  readonly type: "delivery-workflow";
  readonly coreArtifactLabel: string;
  readonly supportingItems: readonly {
    readonly id: string;
    readonly label: string;
    readonly detail: string;
  }[];
  readonly destinationLabel: string;
}

export interface ApprovedImageVisual extends ProcessVisualBase {
  readonly type: "approved-image";
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface ApprovedVideoVisual extends ProcessVisualBase {
  readonly type: "approved-video";
  readonly src: string;
  readonly poster: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
}

export interface TypographyVisual extends ProcessVisualBase {
  readonly type: "typography";
  readonly eyebrow: string;
  readonly statement: string;
  readonly supportingLabel?: string;
}

/**
 * Exhaustive 10-variant discriminated union for Process Visuals (Prompt 29 Section 10).
 */
export type ProcessVisual =
  | DiscoveryMapVisual
  | RequirementsDocumentVisual
  | WireframeCompositionVisual
  | ArchitectureDiagramVisual
  | EngineeringWorkflowVisual
  | TestingWorkflowVisual
  | DeliveryWorkflowVisual
  | ApprovedImageVisual
  | ApprovedVideoVisual
  | TypographyVisual;

export interface ProcessStageRecord {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly publicationStatus: ProcessPublicationStatus;
  readonly eyebrow?: string;
  readonly objective?: string;
  readonly activities?: readonly ProcessActivity[];
  readonly potentialDeliverables?: readonly ProcessDeliverable[];
  readonly collaborationNotes?: string;
  readonly decisionPoints?: readonly string[];
  readonly completionIndicators?: readonly string[];
  readonly relatedServiceIds?: readonly string[];
  readonly relatedCapabilityIds?: readonly string[];
  readonly relatedTechnologyIds?: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly visual?: ProcessVisual;
  readonly visualTheme?: "dark" | "light";
  readonly nextStageIds?: readonly string[];
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface ProcessStageVariationOverride {
  readonly summary?: string;
  readonly description?: string;
  readonly collaborationNotes?: string;
  readonly extraActivities?: readonly ProcessActivity[];
  readonly extraDeliverables?: readonly ProcessDeliverable[];
}

export interface ServiceProcessVariationRecord {
  readonly id: string;
  readonly serviceId: string;
  readonly serviceLabel: string;
  readonly summary: string;
  readonly includedStageIds?: readonly string[];
  readonly excludedStageIds?: readonly string[];
  readonly stageOverrides?: Readonly<Record<string, ProcessStageVariationOverride>>;
  readonly publicationStatus: ProcessPublicationStatus;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface EngineeringPrincipleRecord {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly relatedProjectIds?: readonly string[];
  readonly publicationStatus: ProcessPublicationStatus;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface CollaborationPrincipleRecord {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly publicationStatus: ProcessPublicationStatus;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface ProcessProjectEvidenceRecord {
  readonly id: string;
  readonly projectId: string;
  readonly stageId: string;
  readonly stageLabel: string;
  readonly explanation: string;
  readonly displayOrder: number;
  readonly publicationStatus: ProcessPublicationStatus;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface PublishedProcessStage {
  readonly id: string;
  readonly slug: string;
  readonly anchorId: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly eyebrow?: string;
  readonly objective?: string;
  readonly activities: readonly ProcessActivity[];
  readonly potentialDeliverables: readonly ProcessDeliverable[];
  readonly collaborationNotes?: string;
  readonly decisionPoints: readonly string[];
  readonly completionIndicators: readonly string[];
  readonly relatedServiceIds: readonly string[];
  readonly capabilities: readonly PublishedServiceCapability[];
  readonly technologies: readonly PublishedServiceTechnology[];
  readonly relatedProjects: readonly PublishedServiceProject[];
  readonly visual: ProcessVisual;
  readonly visualTheme: "dark" | "light";
  readonly nextStageIds: readonly string[];
}

export interface PublishedServiceProcessVariation {
  readonly id: string;
  readonly serviceId: string;
  readonly serviceLabel: string;
  readonly summary: string;
  readonly includedStageIds?: readonly string[];
  readonly excludedStageIds?: readonly string[];
  readonly stageOverrides?: Readonly<Record<string, ProcessStageVariationOverride>>;
}

export interface PublishedEngineeringPrinciple {
  readonly id: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly relatedProjects: readonly PublishedServiceProject[];
}

export interface PublishedCollaborationPrinciple {
  readonly id: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
}

export interface PublishedProcessProjectEvidence {
  readonly id: string;
  readonly stageId: string;
  readonly stageLabel: string;
  readonly explanation: string;
  readonly project: PublishedServiceProject;
}

export interface ProcessValidationIssue {
  readonly scope: "stage" | "activity" | "deliverable" | "visual" | "variation" | "principle";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface PublishedProcessPageData {
  readonly stages: readonly PublishedProcessStage[];
  readonly variations: readonly PublishedServiceProcessVariation[];
  readonly engineeringPrinciples: readonly PublishedEngineeringPrinciple[];
  readonly collaborationPrinciples: readonly PublishedCollaborationPrinciple[];
  readonly projectEvidence: readonly PublishedProcessProjectEvidence[];
  readonly hasPublishedContent: boolean;
  readonly totalPublishedStages: number;
}
