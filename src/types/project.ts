import type {
  CaseStudySection,
  CaseStudyStatus,
  ProjectAssets,
  ProjectCoverConfig,
  ProjectImageAsset,
  ProjectLinks,
  ProjectSeo,
  ProjectStatus,
  ProjectTheme,
} from "./case-study";
import type { ContentStatus, DraftableField } from "./site";
import type { ProjectFeature } from "./project-storytelling";
import type { ProjectTechnologyUse } from "./project-technology";
import type { WorkCategoryId } from "./work";

export type ProjectCategory =
  | "Enterprise SaaS"
  | "AI & Automation"
  | "Marketplace"
  | "Conversational AI"
  | "Service Platform"
  | "Digital Brand"
  | "Full-Stack Engineering";

export type ProjectFilterCategoryId = Exclude<WorkCategoryId, "all">;

/** Alias preserving ergonomic imports across shared media components */
export type ProjectMedia = ProjectImageAsset;

/**
 * Authoring input for a canonical project entry inside `src/content/projects/<slug>.ts`.
 * Distinguishes required identity fields from optional verified metadata and case study sections
 * so unverified information stays honestly omitted instead of filled with fabricated strings.
 */
export interface ProjectInput {
  /* Required identity */
  id: string;
  slug: string;
  title: string;
  summary: string;
  primaryCategory: ProjectCategory;
  categories: readonly ProjectFilterCategoryId[];

  /* Optional verified editorial copy & metadata */
  subtitle?: string;
  description?: string;
  tags?: readonly string[];
  role?: string;
  services?: readonly string[];
  technologies?: readonly string[];
  client?: string;
  year?: string;
  duration?: string;
  projectType?: string;
  industry?: string;

  /* Publication & ordering */
  featured: boolean;
  published: boolean;
  displayOrder: number;
  status: ProjectStatus;
  caseStudyStatus: CaseStudyStatus;

  /* Visual identity (merged cleanly with safe neutral defaults) */
  theme?: Partial<ProjectTheme>;

  /* Typed media & external links (optional verified entries only) */
  assets?: Partial<ProjectAssets>;
  /** Cinematic cover composition (variant, aspect, background, reveal/parallax) */
  cover?: ProjectCoverConfig;
  links?: ProjectLinks;

  /* Flexible ordered case study sections */
  sections?: readonly CaseStudySection[];
  features?: readonly ProjectFeature[];
  technologyUses?: readonly ProjectTechnologyUse[];

  /* Navigation & SEO */
  nextProjectSlug?: string;
  relatedSlugs?: readonly string[];
  seo?: Partial<ProjectSeo>;
}

/**
 * Canonical normalized, JSON-serializable `Project` record consumed across Homepage,
 * Work Archive, Floating Previews, Case Studies, Sitemap, and Next-Project navigation.
 */
export interface Project {
  /* Canonical Prompt 17 model */
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  summary: string;
  description?: string;
  primaryCategory: ProjectCategory;
  categories: readonly ProjectFilterCategoryId[];
  tags: readonly string[];
  role?: string;
  services: readonly string[];
  technologies: readonly string[];
  client?: string;
  year?: string;
  duration?: string;
  projectType?: string;
  industry?: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  status: ProjectStatus;
  caseStudyStatus: CaseStudyStatus;
  theme: ProjectTheme;
  assets: ProjectAssets;
  /** Resolved cover composition config */
  coverConfig: ProjectCoverConfig;
  links: ProjectLinks;
  sections: readonly CaseStudySection[];
  features: readonly ProjectFeature[];
  technologyUses: readonly ProjectTechnologyUse[];
  nextProjectSlug?: string;
  relatedSlugs: readonly string[];
  seo: ProjectSeo;

  /* Synchronized read-only aliases for existing Homepage/Work/Media consumers (zero duplicated authoring) */
  name: string;
  shortDescription: string;
  category: ProjectCategory;
  filterCategories: readonly ProjectFilterCategoryId[];
  techStack: readonly string[];
  backgroundColor: string;
  thumbnail: ProjectMedia | null;
  hoverPreview: ProjectMedia | null;
  coverImage: ProjectMedia | null;
  screenshots: readonly ProjectMedia[];
  previews: {
    desktop: ProjectMedia | null;
    mobile: ProjectMedia | null;
  };
  order: number;
  caseStudyAvailable: boolean;
  contentStatus: ContentStatus;
  /** Synchronized structured metadata bridges used by legacy `ProjectMetadata` & Work/SelectedWork year checks */
  yearMeta: DraftableField<string | null>;
  roleMeta: DraftableField<string | null>;
  liveUrlMeta: DraftableField<string | null>;
  githubUrlMeta: DraftableField<string | null>;
  projectStatusMeta: DraftableField<ProjectStatus>;
}

/** Public fields used by interactive work listings and previews. */
export type ProjectListing = Pick<
  Project,
  | "id"
  | "slug"
  | "name"
  | "shortDescription"
  | "category"
  | "filterCategories"
  | "published"
  | "year"
  | "backgroundColor"
> & { assets: Pick<ProjectAssets, "thumbnail" | "hoverPreview" | "cover"> };
