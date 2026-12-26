import type { AvailabilityConfig } from "@/config/availability";
import type { PortfolioSeoConfig } from "@/config/seo";
import type { PlaygroundExperiment } from "@/data/experiments";
import type { TestimonialRecord } from "@/data/testimonials";
import type { PortfolioAssetId, PortfolioAssetRecord } from "@/types/assets";
import type { ProfessionalCredential } from "@/types/credential";
import type { AcademicInstitution, EducationRecord } from "@/types/education";
import type { ExperienceOrganization, ProfessionalExperience } from "@/types/experience";
import type { NavigationItem } from "@/types";
import type { PersonalProfile } from "@/types/profile";
import type { Project } from "@/types/project";
import type { ResumeConfiguration } from "@/types/resume";
import type { ServiceRecord } from "@/types/service";
import type { SiteConfig } from "@/types/site";
import type { TechnologyRecord } from "@/types/technology";

export type ContentReadinessStatus =
  "approved" | "available-unverified" | "demo" | "missing" | "not-applicable";

export type ContentValidationSeverity = "error" | "warning";

export type ContentDomain =
  | "profile"
  | "availability"
  | "socials"
  | "projects"
  | "experience"
  | "education"
  | "certifications"
  | "skills"
  | "services"
  | "testimonials"
  | "assets"
  | "resume"
  | "navigation"
  | "experiments"
  | "seo"
  | "security";

export interface ContentValidationIssue {
  readonly code: string;
  readonly severity: ContentValidationSeverity;
  readonly domain: ContentDomain;
  readonly id?: string;
  readonly field?: string;
  readonly message: string;
  /** True when the issue blocks public production launch even if safe in local development */
  readonly isLaunchBlocker?: boolean;
}

export interface ContentValidationStats {
  readonly publishedProjects: number;
  readonly featuredProjects: number;
  readonly draftProjects: number;
  readonly totalAssets: number;
  readonly demoAssetsRemaining: number;
  readonly realAssetsDetected: number;
  readonly publishedExperience: number;
  readonly publishedEducation: number;
  readonly publishedCertifications: number;
  readonly publishedSkills: number;
  readonly publishedServices: number;
  readonly publishedTestimonials: number;
  readonly verifiedSocials: number;
  readonly enabledExperiments: number;
}

export interface ContentValidationReport {
  /** True strictly when zero critical errors exist (safe to build and develop) */
  readonly valid: boolean;
  /** True strictly when zero critical errors AND zero launch-blocker warnings exist */
  readonly launchReady: boolean;
  readonly errors: readonly ContentValidationIssue[];
  readonly warnings: readonly ContentValidationIssue[];
  readonly stats: ContentValidationStats;
}

export interface ContentCompletenessItem {
  readonly id: string;
  readonly area: string;
  readonly status: ContentReadinessStatus;
  readonly launchBlocker: boolean;
  readonly sourceFile: string;
  readonly summary: string;
  readonly actionRequired: string;
}

export interface ContentCompletenessReport {
  readonly generatedAt: string;
  readonly items: readonly ContentCompletenessItem[];
  readonly counts: Readonly<Record<ContentReadinessStatus, number>>;
  readonly launchBlockerCount: number;
  readonly optionalImprovementCount: number;
}

/**
 * Canonical typed aggregate of all portfolio content registries.
 * Used for deterministic validation, completeness auditing, and future CMS adapter portability.
 */
export interface PortfolioContentBundle {
  readonly site: SiteConfig;
  readonly profile: PersonalProfile;
  readonly availability: AvailabilityConfig;
  readonly assets: Readonly<Record<PortfolioAssetId, PortfolioAssetRecord>>;
  readonly projects: readonly Project[];
  readonly experiences: readonly ProfessionalExperience[];
  readonly organizations: readonly ExperienceOrganization[];
  readonly education: readonly EducationRecord[];
  readonly institutions: readonly AcademicInstitution[];
  readonly certifications: readonly ProfessionalCredential[];
  readonly skills: readonly TechnologyRecord[];
  readonly services: readonly ServiceRecord[];
  readonly testimonials: readonly TestimonialRecord[];
  readonly resume: ResumeConfiguration;
  readonly navigation: readonly NavigationItem[];
  readonly experiments: readonly PlaygroundExperiment[];
  readonly seo: PortfolioSeoConfig;
}

/**
 * Lightweight read-only CMS integration boundary (Phase 9.5 Section 34).
 *
 * Local TypeScript registries implement this contract by default. A future external
 * headless CMS (e.g., Sanity, Payload, Contentful) can implement this read-only interface
 * without changing page components, selectors, or exposing write APIs.
 */
export interface ContentProviderAdapter {
  readonly providerId: "local-ts" | "sanity" | "payload" | "contentful" | (string & {});
  readonly readOnly: true;
  getBundle(): Promise<PortfolioContentBundle>;
  getPublishedProjects(): Promise<readonly Project[]>;
  getProjectBySlug(slug: string): Promise<Project | null>;
  getApprovedTestimonials(): Promise<readonly TestimonialRecord[]>;
}
