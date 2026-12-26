import type { AvailabilityStatus } from "@/components/ui/StatusIndicator";
import type { ContentStatus } from "./site";

/**
 * Four-stage editorial approval lifecycle for personal branding content (Prompt 25 Section 72).
 * Only records with `approvalStatus === "published"` AND `published === true` may appear publicly.
 */
export type PersonalApprovalStatus = "draft" | "owner-review" | "approved" | "published";

export type WorkingPrincipleCategory =
  "engineering" | "design" | "collaboration" | "learning" | "product-thinking" | "delivery";

export type PersonalInterestCategory =
  | "technology"
  | "reading"
  | "entrepreneurship"
  | "photography"
  | "music"
  | "travel"
  | "fitness"
  | "sports"
  | "design"
  | "creative"
  | "learning"
  | "community";

export type PersonalPhotoCategory =
  | "portrait"
  | "workspace"
  | "creative-process"
  | "event"
  | "travel"
  | "hobby"
  | "everyday"
  | "team"
  | "project";

export interface PersonalManifestoItem {
  readonly id: string;
  readonly statement: string;
  readonly displayOrder: number;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
}

export interface PhilosophyPillarBlock {
  readonly id: string;
  readonly eyebrow?: string;
  readonly headline: string;
  readonly statement: string;
  readonly themes?: readonly string[];
  readonly steps?: readonly {
    readonly id: string;
    readonly title: string;
    readonly description: string;
  }[];
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
}

export interface PersonalPhilosophy {
  readonly id: string;
  readonly sectionLabel: string;
  readonly headline: string;
  readonly supportingParagraphs: readonly string[];
  readonly highlightedStatement?: {
    readonly text: string;
    readonly supportingNote?: string;
    readonly enableScrollEmphasis?: boolean;
  };
  readonly manifesto?: readonly PersonalManifestoItem[];
  readonly engineeringPhilosophy?: PhilosophyPillarBlock;
  readonly creativePhilosophy?: PhilosophyPillarBlock;
  readonly problemSolvingPhilosophy?: PhilosophyPillarBlock;
  readonly relatedProjectIds?: readonly string[];
  readonly displayOrder: number;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  /** Strictly server-only internal review notes — stripped before client serialization */
  readonly reviewNote?: string;
}

export interface PersonalValue {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly shortStatement: string;
  readonly description?: string;
  readonly practicalApplication?: string;
  readonly relatedProjectIds?: readonly string[];
  readonly relatedExperienceIds?: readonly string[];
  readonly displayOrder: number;
  readonly featured?: boolean;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  readonly reviewNote?: string;
}

export interface WorkingPrinciple {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category: WorkingPrincipleCategory;
  readonly practicalExample?: string;
  readonly relatedProjectIds?: readonly string[];
  readonly displayOrder: number;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  readonly reviewNote?: string;
}

export interface PersonalPhotography {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption?: string;
  readonly category: PersonalPhotoCategory;
  readonly objectFit?: "cover" | "contain";
  readonly objectPosition?: string;
  readonly displayOrder: number;
  readonly photographerCredit?: string;
  readonly locationLabel?: string;
  readonly captureDate?: string;
  readonly relatedInterestIds?: readonly string[];
  readonly galleryGroup?: string;
  readonly publicationApproval: boolean;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  /** Strictly server-only privacy audit notes — never serialized to clients */
  readonly privacyNotes?: string;
}

export interface PersonalInterest {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: PersonalInterestCategory;
  readonly shortDescription?: string;
  readonly description?: string;
  readonly imageId?: string;
  readonly optionalExternalLink?: {
    readonly label: string;
    readonly href: string;
  };
  readonly displayOrder: number;
  readonly featured?: boolean;
  readonly relatedProjectIds?: readonly string[];
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  readonly reviewNote?: string;
}

export interface PersonalAmbition {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly category?: string;
  readonly displayOrder: number;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
}

export interface FutureDirection {
  readonly id: string;
  readonly sectionLabel: string;
  readonly headline: string;
  readonly supportingParagraphs: readonly string[];
  readonly ambitions?: readonly PersonalAmbition[];
  readonly photoId?: string;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  readonly reviewNote?: string;
}

export interface PersonalStatement {
  readonly id: string;
  readonly statement: string;
  readonly accentLine?: string;
  readonly showSignature?: boolean;
  readonly alignment?: "left" | "center";
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  readonly reviewNote?: string;
}

export interface PersonalIdentityNarrative {
  readonly eyebrow: string;
  readonly headline: string;
  readonly supportingCopy: string;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
}

export interface RelatedProjectRef {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly href: string;
}

export interface RelatedExperienceRef {
  readonly id: string;
  readonly anchor: string;
  readonly roleTitle: string;
  readonly companyName: string;
  readonly href: string;
}

export interface PublishedPersonalPhoto {
  readonly id: string;
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly caption?: string;
  readonly category: PersonalPhotoCategory;
  readonly objectFit: "cover" | "contain";
  readonly objectPosition: string;
  readonly photographerCredit?: string;
  readonly locationLabel?: string;
  readonly captureDate?: string;
  readonly blurDataURL?: string;
  readonly isDemo?: boolean;
  readonly devSpecimen?: boolean;
}

export interface PublishedPersonalPhilosophy {
  readonly id: string;
  readonly sectionLabel: string;
  readonly headline: string;
  readonly supportingParagraphs: readonly string[];
  readonly highlightedStatement: {
    readonly text: string;
    readonly supportingNote?: string;
    readonly enableScrollEmphasis: boolean;
  } | null;
  readonly manifesto: readonly {
    readonly id: string;
    readonly formattedNumber: string;
    readonly statement: string;
  }[];
  readonly engineeringPhilosophy: PhilosophyPillarBlock | null;
  readonly creativePhilosophy: PhilosophyPillarBlock | null;
  readonly problemSolvingPhilosophy: PhilosophyPillarBlock | null;
  readonly relatedProjects: readonly RelatedProjectRef[];
}

export interface PublishedPersonalValue {
  readonly id: string;
  readonly slug: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly shortStatement: string;
  readonly description?: string;
  readonly practicalApplication?: string;
  readonly hasExpandableDetails: boolean;
  readonly relatedProjects: readonly RelatedProjectRef[];
  readonly relatedExperiences: readonly RelatedExperienceRef[];
}

export interface PublishedWorkingPrinciple {
  readonly id: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly description: string;
  readonly category: WorkingPrincipleCategory;
  readonly categoryLabel: string;
  readonly practicalExample?: string;
  readonly relatedProjects: readonly RelatedProjectRef[];
}

export interface PublishedPersonalInterest {
  readonly id: string;
  readonly slug: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly category: PersonalInterestCategory;
  readonly categoryLabel: string;
  readonly shortDescription?: string;
  readonly description?: string;
  readonly photo: PublishedPersonalPhoto | null;
  readonly externalLink: { readonly label: string; readonly href: string } | null;
  readonly relatedProjects: readonly RelatedProjectRef[];
}

export interface PublishedFutureDirection {
  readonly id: string;
  readonly sectionLabel: string;
  readonly headline: string;
  readonly supportingParagraphs: readonly string[];
  readonly ambitions: readonly {
    readonly id: string;
    readonly formattedNumber: string;
    readonly title: string;
    readonly description: string;
    readonly category?: string;
  }[];
  readonly photo: PublishedPersonalPhoto | null;
}

export interface PublishedPersonalStatement {
  readonly id: string;
  readonly statement: string;
  readonly accentLine?: string;
  readonly showSignature: boolean;
  readonly alignment: "left" | "center";
}

export interface AboutRelatedDestination {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly href: string;
  readonly transitionTitle: string;
}

export interface AboutConclusionPropsData {
  readonly sectionLabel: string;
  readonly headline: string;
  readonly supportingStatement: string;
  readonly contactLabel: string;
  readonly contactHref: string;
  readonly contactTransitionTitle: string;
  readonly availabilityStatus: AvailabilityStatus;
  readonly availabilityLabel?: string;
  readonly relatedLinks: readonly AboutRelatedDestination[];
  readonly curveEnabled: boolean;
  readonly precedingSurface: "light" | "off-white";
  readonly contentStatus: ContentStatus;
}

export interface AboutPageChapter {
  readonly id: string;
  readonly formattedNumber: string;
  readonly label: string;
}

export interface PublishedPersonalContent {
  readonly philosophy: PublishedPersonalPhilosophy | null;
  readonly values: readonly PublishedPersonalValue[];
  readonly workingPrinciples: readonly PublishedWorkingPrinciple[];
  readonly beyondCodingHeader: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly supportingCopy: string;
  } | null;
  readonly interests: readonly PublishedPersonalInterest[];
  readonly photography: readonly PublishedPersonalPhoto[];
  readonly futureDirection: PublishedFutureDirection | null;
  readonly signatureStatement: PublishedPersonalStatement | null;
  readonly conclusion: AboutConclusionPropsData;
}

export interface PersonalContentValidationIssue {
  readonly scope:
    | "philosophy"
    | "value"
    | "working-principle"
    | "interest"
    | "photography"
    | "future-direction"
    | "statement"
    | "conclusion";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}
