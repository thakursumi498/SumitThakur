import type { PersonalApprovalStatus } from "./personal";

/**
 * Canonical Skills & Technology Ecosystem Category IDs (Prompt 26 Sections 11–12 & Prompt 27 ready).
 */
export type SkillCategoryId =
  | "languages"
  | "frontend"
  | "backend"
  | "databases"
  | "ai-ml"
  | "automation"
  | "cloud-devops"
  | "creative"
  | "tools"
  | "design"
  | "testing"
  | "architecture";

/**
 * Qualitative usage classification — strictly replaces arbitrary percentages or fake scores
 * (Prompt 26 Sections 14–15).
 */
export type TechnologyUsageStatus =
  "primary" | "regular" | "project-based" | "familiar" | "exploring" | "unknown";

export type TechnologyRelationshipType =
  "framework-of" | "built-with" | "pairs-with" | "runtime-for" | "integrates-with" | "related";

export type TechnologyIconVariant = "monochrome" | "brand" | "monogram";

export interface TechnologyIconSpec {
  readonly type: "svg-path" | "local-svg" | "monogram";
  /** Simple Icons / Devicon-aligned single-path or multi-path vector geometry inside `viewBox` */
  readonly paths?: readonly string[];
  readonly strokePaths?: readonly string[];
  readonly strokeWidth?: number;
  readonly viewBox?: string;
  /** Optional approved local SVG under `/icons/technologies/` */
  readonly src?: string;
  readonly darkSrc?: string;
  readonly lightSrc?: string;
  /** Short 2–3 character typographic fallback (e.g., "TS", "NX", "PG") */
  readonly monogram: string;
  /** Whether the official brand color has enough contrast or requires lightening on dark charcoal */
  readonly darkBrandColor?: string;
  readonly licenseNote?: string;
}

export interface TechnologyCategoryRecord {
  readonly id: SkillCategoryId;
  readonly slug: string;
  readonly title: string;
  readonly shortTitle: string;
  readonly description: string;
  readonly displayOrder: number;
  readonly featured: boolean;
  readonly published: boolean;
}

export interface TechnologyVocabularyEntry {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  /** Legacy case-study category key preserved for backward compatibility */
  readonly category:
    | "frontend"
    | "backend"
    | "database"
    | "ai"
    | "authentication"
    | "infrastructure"
    | "devops"
    | "testing"
    | "integration"
    | "design"
    | "automation";
  readonly primaryCategoryId: SkillCategoryId;
  readonly categoryIds: readonly SkillCategoryId[];
  readonly officialUrl: string;
  readonly documentationUrl?: string;
  readonly description: string;
  readonly aliases: readonly string[];
  readonly brandColor: string;
  readonly icon: TechnologyIconSpec;
  readonly relatedTechnologyIds?: readonly string[];
}

export interface TechnologyRecord {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
  readonly categoryIds: readonly SkillCategoryId[];
  readonly primaryCategoryId: SkillCategoryId;
  readonly icon: TechnologyIconSpec;
  readonly brandColor: string;
  readonly officialUrl: string;
  readonly documentationUrl?: string;
  readonly aliases?: readonly string[];
  readonly usageStatus: TechnologyUsageStatus;
  readonly experienceContext?: string;
  readonly featured: boolean;
  readonly displayOrder: number;
  readonly relatedProjectIds?: readonly string[];
  readonly relatedExperienceIds?: readonly string[];
  readonly relatedCertificationIds?: readonly string[];
  readonly relatedTechnologyIds?: readonly string[];
  readonly capabilityIds?: readonly string[];
  readonly relationshipTypes?: Readonly<Record<string, TechnologyRelationshipType>>;
  readonly learningSince?: string;
  readonly lastUsed?: string;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
  /** Strictly server-only notes — stripped before passing props to Client Components */
  readonly ownerApprovedNotes?: string;
  readonly privateNotes?: string;
}

export type TechnologyEvidenceSourceType =
  "project" | "experience" | "certification" | "owner-confirmation" | "learning";

export interface TechnologyEvidenceRecord {
  readonly id: string;
  readonly technologyId: string;
  readonly sourceType: TechnologyEvidenceSourceType;
  readonly sourceReference: string;
  readonly projectId?: string;
  readonly experienceId?: string;
  readonly certificationId?: string;
  readonly usageDescription: string;
  readonly verificationStatus: "verified" | "pending" | "unverified";
  readonly ownerApprovalStatus: PersonalApprovalStatus;
  readonly publicSummary?: string;
  /** Strictly server-only — never serialized to browser */
  readonly privateNotes?: string;
}

export interface EngineeringCapability {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly category: SkillCategoryId;
  readonly technologyIds: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly relatedExperienceIds?: readonly string[];
  readonly technicalHighlights?: readonly string[];
  readonly approvedEvidenceSummary?: string;
  readonly displayOrder: number;
  readonly approvalStatus: PersonalApprovalStatus;
  readonly published: boolean;
  readonly devSpecimen?: boolean;
}

export interface TechnologyRelatedProject {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly href: string;
  readonly usageSummary?: string;
  readonly thumbnailSrc?: string | null;
}

export interface TechnologyRelatedExperience {
  readonly id: string;
  readonly anchor: string;
  readonly roleTitle: string;
  readonly companyName: string;
  readonly periodDisplay: string;
  readonly href: string;
}

export interface TechnologyRelatedCredential {
  readonly id: string;
  readonly title: string;
  readonly issuerName: string;
  readonly verificationUrl?: string;
}

export interface TechnologyPeerRef {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly primaryCategoryId: SkillCategoryId;
  readonly relationshipType?: TechnologyRelationshipType;
}

export interface PublishedTechnology {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
  readonly shortName: string;
  readonly description: string;
  readonly categoryIds: readonly SkillCategoryId[];
  readonly primaryCategoryId: SkillCategoryId;
  readonly primaryCategoryTitle: string;
  readonly categoryTitles: readonly string[];
  readonly icon: TechnologyIconSpec;
  readonly brandColor: string;
  readonly officialUrl: string | null;
  readonly documentationUrl: string | null;
  readonly aliases: readonly string[];
  readonly usageStatus: TechnologyUsageStatus;
  readonly usageLabel: string | null;
  readonly experienceContext?: string;
  readonly featured: boolean;
  readonly displayOrder: number;
  readonly relatedProjects: readonly TechnologyRelatedProject[];
  readonly relatedExperiences: readonly TechnologyRelatedExperience[];
  readonly relatedCredentials: readonly TechnologyRelatedCredential[];
  readonly relatedTechnologies: readonly TechnologyPeerRef[];
  readonly capabilityIds: readonly string[];
  readonly devSpecimen?: boolean;
}

export interface PublishedTechnologyCategory extends TechnologyCategoryRecord {
  readonly count: number;
}

export interface PublishedEngineeringCapability {
  readonly id: string;
  readonly slug: string;
  readonly formattedNumber: string;
  readonly title: string;
  readonly description: string;
  readonly category: SkillCategoryId;
  readonly categoryTitle: string;
  readonly technologies: readonly { readonly id: string; readonly name: string }[];
  readonly relatedProjects: readonly TechnologyRelatedProject[];
  readonly technicalHighlights: readonly string[];
  readonly approvedEvidenceSummary?: string;
}

export type TechnologyExplorerView = "grid" | "list";

export interface PublishedSkillsPageData {
  readonly technologies: readonly PublishedTechnology[];
  readonly featuredTechnologies: readonly PublishedTechnology[];
  readonly exploringTechnologies: readonly PublishedTechnology[];
  readonly categories: readonly PublishedTechnologyCategory[];
  readonly capabilities: readonly PublishedEngineeringCapability[];
  readonly totalPublishedCount: number;
}

export interface TechnologyValidationIssue {
  readonly scope: "technology" | "category" | "capability" | "evidence";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}
