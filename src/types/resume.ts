import type { AvailabilityStatus } from "@/components/ui/StatusIndicator";
import type { PublishedCredential } from "./credential";
import type { PublishedEducationRecord } from "./education";
import type { Project } from "./project";
import type { ContentStatus } from "./site";

/**
 * Supported viewing modes for `/resume` (Phase 7.4 Section 06).
 * Strictly validated from `?view=` query parameter.
 */
export type ResumeViewMode = "portfolio" | "recruiter";

/**
 * Publication state of the downloadable resume PDF file.
 * Prevents presenting an unapproved draft PDF as a finalized CV.
 */
export type ResumeDocumentStatus = "draft" | "approved" | "unavailable";

export type ResumeSectionId =
  "overview" | "experience" | "skills" | "projects" | "education" | "certifications" | "links";

export type ResumeSkillCategoryId =
  | "frontend"
  | "backend"
  | "databases"
  | "ai-automation"
  | "cloud-deployment"
  | "dev-tools"
  | "languages"
  | "core-domains";

export interface ResumePortraitData {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly blurDataURL?: string;
  /** True when serving a temporary studio demo image rather than an approved personal photo. */
  readonly isDemo: boolean;
}

/**
 * Authoritative professional profile projection for `/resume`.
 * Derived from `siteConfig` and `personalProfile` — never duplicated.
 */
export interface ProfessionalProfile {
  readonly fullName: string;
  readonly professionalTitle: string;
  readonly secondaryRoles: readonly string[];
  readonly summary: string;
  readonly locationDisplay: string | null;
  readonly timeZone: string;
  readonly availabilityStatus: AvailabilityStatus;
  readonly availabilityLabel: string | null;
  readonly preferredWorkArrangement: string | null;
  readonly portrait: ResumePortraitData | null;
}

export interface ExperienceEntry {
  readonly id: string;
  readonly slug: string;
  readonly anchor: string;
  readonly roleTitle: string;
  readonly companyName: string;
  readonly companyWebsite?: string;
  readonly companyIndustry?: string;
  readonly employmentType?: string;
  readonly dateRange: string;
  readonly duration: string | null;
  readonly locationDisplay: string | null;
  readonly summary?: string;
  readonly responsibilities: readonly string[];
  readonly contributions: readonly {
    readonly title: string;
    readonly summary: string;
    readonly verifiedOutcome?: string;
  }[];
  readonly achievements: readonly {
    readonly text: string;
  }[];
  readonly technologies: readonly string[];
  readonly relatedProjects: readonly {
    readonly slug: string;
    readonly title: string;
    readonly href: string;
  }[];
}

export type EducationEntry = PublishedEducationRecord;
export type CertificationEntry = PublishedCredential;

export interface SkillItem {
  readonly id: string;
  readonly name: string;
  readonly shortMark?: string;
  readonly isPrimary?: boolean;
  readonly projectCount?: number;
}

export interface SkillCategory {
  readonly id: ResumeSkillCategoryId;
  readonly index: string;
  readonly label: string;
  readonly description?: string;
  readonly items: readonly SkillItem[];
}

export interface ResumeSkillsOverview {
  readonly mode: "verified-technologies" | "verified-domains";
  readonly categories: readonly SkillCategory[];
  readonly totalItems: number;
  readonly note: string | null;
}

export interface ResumeProject {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly summary: string;
  readonly category: string;
  readonly projectType: string;
  readonly personalContribution: string | null;
  readonly stack: readonly string[];
  readonly highlights: readonly string[];
  readonly caseStudyHref: string;
  readonly liveUrl: string | null;
  readonly repositoryUrl: string | null;
  readonly thumbnail: {
    readonly src: string;
    readonly alt: string;
    readonly width: number;
    readonly height: number;
    readonly blurDataURL?: string;
    readonly isConceptVisual: boolean;
  } | null;
}

export interface ResumeQuickSummaryItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly href?: string;
  readonly isExternal?: boolean;
}

export interface ResumeProfessionalLink {
  readonly id: string;
  readonly label: string;
  readonly displayValue: string;
  readonly href: string;
  readonly kind: "portfolio" | "email" | "github" | "linkedin" | "x" | "instagram" | "project-demo";
  readonly isExternal: boolean;
}

export interface ResumeSectionNavItem {
  readonly id: ResumeSectionId;
  readonly label: string;
  readonly href: `#${ResumeSectionId}`;
  readonly count?: number;
}

export interface ResolvedResumeDocument {
  readonly filePath: string;
  readonly downloadFilename: string;
  readonly status: ResumeDocumentStatus;
  readonly available: boolean;
  readonly fileSizeBytes: number | null;
  readonly fileSizeLabel: string | null;
  readonly lastUpdated: string | null;
  readonly draftNotice: string | null;
}

export interface ResumeVisibilityConfig {
  readonly showDownloadCv: boolean;
  readonly showContactDetails: boolean;
  readonly showSocialLinks: boolean;
  readonly showCertifications: boolean;
  readonly showHeroPortrait: boolean;
  readonly enableRecruiterMode: boolean;
  /** `null` displays all published projects in canonical order; specify slugs to curate. */
  readonly featuredProjectSlugs: readonly string[] | null;
  /**
   * Controls robots meta tag (`index`/`noindex`) and `/sitemap.xml` inclusion.
   * Note: `noindex` only expresses search-engine preference and is NOT access control.
   */
  readonly allowSearchIndexing: boolean;
}

export interface ResumeConfiguration {
  readonly route: "/resume";
  readonly document: {
    readonly filePath: string;
    readonly downloadFilename: string;
    readonly status: Exclude<ResumeDocumentStatus, "unavailable">;
    readonly lastUpdated: string | null;
    readonly draftNotice: string;
  };
  readonly visibility: ResumeVisibilityConfig;
  readonly preferredWorkArrangement: {
    readonly value: string | null;
    readonly status: ContentStatus;
    readonly note: string;
  };
  readonly hero: {
    readonly eyebrow: string;
    readonly summary: string;
    readonly primaryActions: {
      readonly downloadLabel: string;
      readonly downloadDraftLabel: string;
      readonly viewWorkLabel: string;
      readonly contactLabel: string;
    };
  };
  readonly recruiterCta: {
    readonly eyebrow: string;
    readonly headline: string;
    readonly supportingText: string;
    readonly primaryLabel: string;
    readonly primaryHref: string;
  };
  readonly seo: {
    readonly title: string;
    readonly description: string;
    readonly canonicalPath: "/resume";
  };
  readonly motion: {
    readonly heroDuration: number;
    readonly heroStagger: number;
    readonly sectionDuration: number;
    readonly itemStagger: number;
    readonly revealStart: string;
  };
}

export interface ResumePageData {
  readonly profile: ProfessionalProfile;
  readonly document: ResolvedResumeDocument;
  readonly visibility: ResumeVisibilityConfig;
  readonly quickSummary: readonly ResumeQuickSummaryItem[];
  readonly experiences: readonly ExperienceEntry[];
  readonly totalExperienceLabel: string | null;
  readonly skills: ResumeSkillsOverview;
  readonly projects: readonly ResumeProject[];
  readonly education: readonly EducationEntry[];
  readonly certifications: readonly CertificationEntry[];
  readonly links: readonly ResumeProfessionalLink[];
  readonly sections: readonly ResumeSectionNavItem[];
  readonly directEmail: string | null;
  readonly linkedInUrl: string | null;
  readonly portfolioCanonicalUrl: string;
  readonly initialViewMode: ResumeViewMode;
}

export type ResumeProjectSource = Project;
