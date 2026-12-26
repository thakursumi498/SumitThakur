import type { ContactInquiryType } from "./contact-inquiry";
import type { PublishedServiceProject } from "./service";

export type CollaborationPublicationStatus =
  "draft" | "pending-approval" | "published" | "archived";

export interface CollaborationOpportunityRecord {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly publicationStatus: CollaborationPublicationStatus;
  readonly engagementType?: string;
  readonly suitableFor?: readonly string[];
  readonly relatedServiceIds?: readonly string[];
  readonly relatedCapabilityIds?: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly inquiryType: ContactInquiryType;
  readonly ctaLabel?: string;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface EngagementModelRecord {
  readonly id: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly publicationStatus: CollaborationPublicationStatus;
  readonly inquiryType: ContactInquiryType;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface ProjectSuitabilityRecord {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly publicationStatus: CollaborationPublicationStatus;
  readonly relatedServiceId?: string;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface PublishedCollaborationOpportunity {
  readonly id: string;
  readonly slug: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly engagementType?: string;
  readonly suitableFor: readonly string[];
  readonly relatedProjects: readonly PublishedServiceProject[];
  readonly inquiryType: ContactInquiryType;
  readonly ctaLabel: string;
  readonly contactHref: string;
}

export interface PublishedEngagementModel {
  readonly id: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly summary: string;
  readonly description: string;
  readonly contactHref: string;
}

export interface PublishedProjectSuitabilityItem {
  readonly id: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly description: string;
  readonly contactHref: string;
}

export interface PublishedCollaborationSectionData {
  readonly opportunities: readonly PublishedCollaborationOpportunity[];
  readonly engagementModels: readonly PublishedEngagementModel[];
  readonly suitabilityItems: readonly PublishedProjectSuitabilityItem[];
  readonly hasPublishedContent: boolean;
}

export interface CollaborationValidationIssue {
  readonly scope: "opportunity" | "engagement-model" | "suitability";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}
