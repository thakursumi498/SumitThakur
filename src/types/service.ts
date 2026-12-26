import type {
  PublishedEngineeringCapability,
  SkillCategoryId,
  TechnologyIconSpec,
  TechnologyRelatedProject,
} from "./technology";

export type ServicePublicationStatus = "draft" | "pending-approval" | "published" | "archived";

export type ServiceDeliverableTier = "typical" | "optional" | "project-dependent";

export interface ServiceDeliverable {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly tier: ServiceDeliverableTier;
  readonly relatedCapabilityIds?: readonly string[];
  readonly scopeNotes?: string;
}

export type ServiceMediaKind =
  | "project-screenshot"
  | "device-mockup"
  | "architecture-diagram"
  | "workflow-diagram"
  | "typography-led"
  | "svg-illustration";

export interface ServiceMediaAsset {
  readonly id: string;
  readonly type: ServiceMediaKind;
  readonly src?: string;
  readonly alt: string;
  readonly width?: number;
  readonly height?: number;
  readonly caption?: string;
  readonly poster?: string;
  readonly relatedProjectId?: string;
  readonly objectFit?: "cover" | "contain";
  readonly objectPosition?: string;
  readonly background?: string;
  /** Explicitly flags conceptual/illustrative visuals so they are never mistaken for real client work */
  readonly isIllustrative?: boolean;
  readonly diagramNodes?: readonly { readonly label: string; readonly detail: string }[];
  readonly publicationStatus: ServicePublicationStatus;
  readonly devSpecimen?: boolean;
}

export interface ServiceUseCase {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

export interface ServiceRecord {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
  readonly description: string;
  readonly category: SkillCategoryId | "collaboration";
  readonly categoryLabel: string;
  readonly displayOrder: number;
  readonly featured: boolean;
  readonly publicationStatus: ServicePublicationStatus;
  readonly eyebrow?: string;
  readonly problemStatement?: string;
  readonly approachSummary?: string;
  readonly deliverables?: readonly ServiceDeliverable[];
  readonly useCases?: readonly ServiceUseCase[];
  readonly idealCollaborators?: readonly string[];
  readonly relatedCapabilityIds?: readonly string[];
  readonly relatedTechnologyIds?: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly media?: ServiceMediaAsset;
  readonly previewMedia?: ServiceMediaAsset;
  readonly visualTheme?: "light" | "off-white" | "dark";
  readonly engagementNotes?: string;
  readonly ctaLabel?: string;
  readonly contactSubject?: string;
  /** Strictly true ONLY for dev-only Section 96 playground fixtures */
  readonly devSpecimen?: boolean;
  /** Internal owner confirmation notes — NEVER exposed to client bundles */
  readonly privateNotes?: string;
}

export interface PublishedServiceTechnology {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly brandColor: string;
  readonly icon: TechnologyIconSpec;
}

export interface PublishedServiceCapability {
  readonly id: string;
  readonly title: string;
  readonly description: string;
}

export interface PublishedServiceProject extends TechnologyRelatedProject {
  readonly relationshipNote?: string;
}

export interface PublishedService {
  readonly id: string;
  readonly slug: string;
  readonly anchorId: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly summary: string;
  readonly description: string;
  readonly category: SkillCategoryId | "collaboration";
  readonly categoryLabel: string;
  readonly displayOrder: number;
  readonly featured: boolean;
  readonly eyebrow?: string;
  readonly problemStatement?: string;
  readonly approachSummary?: string;
  readonly deliverables: readonly ServiceDeliverable[];
  readonly useCases: readonly ServiceUseCase[];
  readonly idealCollaborators: readonly string[];
  readonly capabilities: readonly PublishedServiceCapability[];
  readonly technologies: readonly PublishedServiceTechnology[];
  readonly relatedProjects: readonly PublishedServiceProject[];
  readonly media: ServiceMediaAsset | null;
  readonly previewMedia: ServiceMediaAsset | null;
  readonly visualTheme: "light" | "off-white" | "dark";
  readonly engagementNotes?: string;
  readonly ctaLabel: string;
  readonly contactSubject: string;
  readonly contactHref: string;
}

export interface ServiceContactOption {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly contactSubject: string;
}

export interface ServiceNavigationItem {
  readonly id: string;
  readonly slug: string;
  readonly anchorId: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly shortTitle: string;
}

export interface ServiceValidationIssue {
  readonly scope: "service" | "deliverable" | "media";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}

export interface PublishedServicesPageData {
  readonly services: readonly PublishedService[];
  readonly featuredService: PublishedService | null;
  readonly featuredServices: readonly PublishedService[];
  readonly relatedWorkProjects: readonly PublishedServiceProject[];
  readonly contactOptions: readonly ServiceContactOption[];
  readonly navigationItems: readonly ServiceNavigationItem[];
  readonly totalPublishedCount: number;
}

export interface ServiceAccordionState {
  readonly expandedServiceId: string | null;
  readonly hoveredServiceId: string | null;
}

export type ServiceAccordionAction =
  | { readonly type: "toggle"; readonly serviceId: string }
  | { readonly type: "expand"; readonly serviceId: string }
  | { readonly type: "collapse-all" }
  | { readonly type: "hover"; readonly serviceId: string | null }
  | { readonly type: "reset" };

export type ServiceCapabilitySource = Pick<
  PublishedEngineeringCapability,
  "id" | "title" | "description"
>;
