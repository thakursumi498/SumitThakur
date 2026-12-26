import type { Metadata } from "next";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { isSafeExternalUrl } from "@/lib/projects/validateProject";
import { resolveIndexingEnabled } from "@/config/seo";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import type { VerifiedContactDetails, VerifiedSocialLink } from "@/types/contact";
import type { PublishedCredential } from "@/types/credential";
import type { PublishedEducationRecord } from "@/types/education";
import type { Project } from "@/types/project";
import type {
  ExperienceEntry,
  ProfessionalProfile,
  ResumeConfiguration,
  ResumeProfessionalLink,
  ResumeProject,
  ResumeQuickSummaryItem,
  ResumeSectionNavItem,
  ResumeSkillCategoryId,
  ResumeSkillsOverview,
  ResumeViewMode,
  ResumeVisibilityConfig,
  SkillCategory,
  SkillItem,
} from "@/types/resume";
import type { PublishedTechnology, SkillCategoryId } from "@/types/technology";
import type { PublishedExperience } from "@/lib/experience/registry";

/**
 * Strictly validates `?view=` query parameter into a supported resume view mode.
 * Unknown or missing values safely default to `"portfolio"`.
 * When `recruiterModeEnabled` is `false`, always returns `"portfolio"`.
 */
export function parseResumeViewMode(
  raw: string | readonly string[] | undefined | null,
  recruiterModeEnabled: boolean = resumeConfig.visibility.enableRecruiterMode
): ResumeViewMode {
  if (!recruiterModeEnabled) return "portfolio";
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (typeof candidate !== "string") return "portfolio";
  const normalized = candidate.trim().toLowerCase();
  if (normalized === "recruiter") return "recruiter";
  return "portfolio";
}

/**
 * Constructs a clean shareable `/resume` path containing zero personal data in query params.
 */
export function buildResumeModeHref(mode: ResumeViewMode): string {
  return mode === "recruiter" ? "/resume?view=recruiter" : "/resume";
}

/**
 * Validates that a configured local resume PDF path is strictly a clean, traversal-free
 * `.pdf` file located under `/resume/` or `/documents/`.
 */
export function isSafePublicResumePdfPath(filePath: string | null | undefined): filePath is string {
  if (typeof filePath !== "string") return false;
  if (filePath.includes("..") || filePath.includes("\\")) return false;
  return /^\/(?:resume|documents)\/[a-z0-9][a-z0-9_-]*\.pdf$/i.test(filePath);
}

/**
 * Human-readable byte size formatting for downloadable CV metadata.
 */
export function formatResumeFileSize(bytes: number | null | undefined): string | null {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

/**
 * Projects verified roles from the canonical Experience registry (`getProfessionalHistory`)
 * into clean, recruiter-scannable resume entries while preserving reverse chronological order.
 */
export function mapExperiencesToResumeEntries(
  roles: readonly PublishedExperience[]
): readonly ExperienceEntry[] {
  return roles.map((role) => {
    const dateRange = role.dates.end ? `${role.dates.start} — ${role.dates.end}` : role.dates.start;
    return {
      id: role.id,
      slug: role.slug,
      anchor: role.anchor,
      roleTitle: role.roleTitle,
      companyName: role.company.name,
      companyWebsite: role.company.website,
      companyIndustry: role.company.industry,
      employmentType: role.employment ?? undefined,
      dateRange,
      duration: role.duration,
      locationDisplay: role.place || role.company.location || null,
      summary: role.summary,
      responsibilities: role.responsibilities,
      contributions: role.contributions.map((item) => ({
        title: item.title,
        summary: item.summary,
        verifiedOutcome: item.verifiedOutcome,
      })),
      achievements: role.achievements.map((item) => ({ text: item.text })),
      technologies: role.technologies,
      relatedProjects: role.projects.map((proj) => ({
        slug: proj.slug,
        title: proj.title,
        href: `/work/${proj.slug}`,
      })),
    };
  });
}

const RESUME_SKILL_CATEGORY_META: Readonly<
  Record<
    Exclude<ResumeSkillCategoryId, "core-domains">,
    { readonly index: string; readonly label: string }
  >
> = {
  frontend: { index: "01", label: "Frontend Engineering" },
  backend: { index: "02", label: "Backend Engineering" },
  databases: { index: "03", label: "Databases" },
  "ai-automation": { index: "04", label: "AI & Automation" },
  "cloud-deployment": { index: "05", label: "Cloud & Deployment" },
  "dev-tools": { index: "06", label: "Development Tools" },
  languages: { index: "07", label: "Programming Languages" },
};

const RESUME_SKILL_CATEGORY_ORDER: readonly Exclude<ResumeSkillCategoryId, "core-domains">[] = [
  "frontend",
  "backend",
  "databases",
  "ai-automation",
  "cloud-deployment",
  "dev-tools",
  "languages",
];

function mapTechnologyCategoryToResumeCategory(
  category: SkillCategoryId
): Exclude<ResumeSkillCategoryId, "core-domains"> {
  switch (category) {
    case "frontend":
    case "creative":
      return "frontend";
    case "backend":
    case "architecture":
      return "backend";
    case "databases":
      return "databases";
    case "ai-ml":
    case "automation":
      return "ai-automation";
    case "cloud-devops":
      return "cloud-deployment";
    case "tools":
    case "design":
    case "testing":
      return "dev-tools";
    case "languages":
      return "languages";
  }
}

/**
 * Organizes owner-approved verified technologies from the centralized skills registry
 * into clean recruiter categories (zero fake percentages, zero progress bars).
 *
 * When zero individual technologies have been approved in `src/data/technologies.ts`,
 * falls back honestly to verified core engineering disciplines from `siteConfig` /
 * `personalProfile` so no unverified tools are ever fabricated.
 */
export function buildResumeSkillsOverview(params: {
  readonly publishedTechnologies: readonly PublishedTechnology[];
  readonly verifiedDomains: readonly string[];
}): ResumeSkillsOverview {
  const { publishedTechnologies, verifiedDomains } = params;

  if (publishedTechnologies.length > 0) {
    const grouped = new Map<Exclude<ResumeSkillCategoryId, "core-domains">, SkillItem[]>();

    for (const tech of publishedTechnologies) {
      const targetId = mapTechnologyCategoryToResumeCategory(tech.primaryCategoryId);
      const list = grouped.get(targetId) ?? [];
      list.push({
        id: tech.id,
        name: tech.name,
        shortMark: tech.shortName,
        isPrimary: tech.usageStatus === "primary" || tech.featured,
        projectCount: tech.relatedProjects.length,
      });
      grouped.set(targetId, list);
    }

    const categories: SkillCategory[] = [];
    let counter = 1;
    for (const catId of RESUME_SKILL_CATEGORY_ORDER) {
      const items = grouped.get(catId);
      if (!items || items.length === 0) continue;
      categories.push({
        id: catId,
        index: String(counter).padStart(2, "0"),
        label: RESUME_SKILL_CATEGORY_META[catId].label,
        items,
      });
      counter += 1;
    }

    return {
      mode: "verified-technologies",
      categories,
      totalItems: publishedTechnologies.length,
      note: null,
    };
  }

  const uniqueDomains = [...new Set(verifiedDomains.map((item) => item.trim()).filter(Boolean))];
  if (uniqueDomains.length === 0) {
    return {
      mode: "verified-domains",
      categories: [],
      totalItems: 0,
      note: null,
    };
  }

  return {
    mode: "verified-domains",
    categories: [
      {
        id: "core-domains",
        index: "01",
        label: "Core Engineering Domains",
        description:
          "Verified areas of focus from portfolio profile. Granular tool-by-tool stack entries populate automatically once confirmed in the skills registry.",
        items: uniqueDomains.map((domain, idx) => ({
          id: `domain-${idx + 1}`,
          name: domain,
          isPrimary: true,
        })),
      },
    ],
    totalItems: uniqueDomains.length,
    note: "Individual tools and frameworks are intentionally omitted until verified in the centralized skills registry.",
  };
}

/**
 * Selects real published projects from the canonical project registry for `/resume`.
 * Preserves deterministic order, strips unsafe external URLs, and explicitly flags
 * temporary demo concept visuals so they are never misrepresented as shipped captures.
 */
export function selectResumeProjects(
  publishedProjects: readonly Project[],
  featuredProjectSlugs: readonly string[] | null = null
): readonly ResumeProject[] {
  const allowedSlugs =
    featuredProjectSlugs && featuredProjectSlugs.length > 0 ? new Set(featuredProjectSlugs) : null;

  const filtered = allowedSlugs
    ? publishedProjects.filter((project) => allowedSlugs.has(project.slug))
    : publishedProjects;

  return filtered.map((project) => {
    const stackNames = [
      ...new Set(
        [
          ...(project.technologies ?? []),
          ...(project.technologyUses?.map((use) => use.technologyId) ?? []),
        ].filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      ),
    ];

    const rawLive = project.links?.live;
    const liveUrl =
      rawLive &&
      rawLive.visibility !== "private" &&
      rawLive.visibility !== "internal" &&
      isSafeExternalUrl(rawLive.url)
        ? rawLive.url
        : null;

    const rawRepo = project.links?.github;
    const repositoryUrl =
      rawRepo &&
      rawRepo.visibility !== "private" &&
      rawRepo.visibility !== "internal" &&
      isSafeExternalUrl(rawRepo.url)
        ? rawRepo.url
        : null;

    const highlights = (project.features ?? [])
      .map((feature) => feature.title?.trim() ?? "")
      .filter((item) => item.length > 0);

    const thumb = project.assets.thumbnail ?? project.assets.cover ?? null;

    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      category: project.primaryCategory,
      projectType: project.projectType ?? project.primaryCategory,
      personalContribution:
        project.role && project.role.trim().length > 0 ? project.role.trim() : null,
      stack: stackNames,
      highlights,
      caseStudyHref: `/work/${project.slug}`,
      liveUrl,
      repositoryUrl,
      thumbnail: thumb
        ? {
            src: thumb.src,
            alt: thumb.alt,
            width: thumb.width,
            height: thumb.height,
            blurDataURL: thumb.blurDataURL,
            isConceptVisual: Boolean(thumb.isDemo),
          }
        : null,
    };
  });
}

/**
 * Builds the compact recruiter glance overview strictly from verified facts.
 * Never invents years of experience, work arrangement, or residential addresses.
 */
export function buildResumeQuickSummary(params: {
  readonly profile: ProfessionalProfile;
  readonly education: readonly PublishedEducationRecord[];
  readonly totalExperienceLabel: string | null;
  readonly details: VerifiedContactDetails;
  readonly visibility: ResumeVisibilityConfig;
}): readonly ResumeQuickSummaryItem[] {
  const { profile, education, totalExperienceLabel, details, visibility } = params;
  const items: ResumeQuickSummaryItem[] = [];

  if (profile.professionalTitle) {
    items.push({
      id: "role",
      label: "Primary Role",
      value: profile.professionalTitle,
    });
  }

  if (profile.locationDisplay) {
    items.push({
      id: "location",
      label: "Location",
      value: profile.locationDisplay,
    });
  }

  if (profile.secondaryRoles.length > 0) {
    items.push({
      id: "domain",
      label: "Core Domains",
      value: profile.secondaryRoles.slice(0, 3).join(" · "),
    });
  }

  if (education.length > 0) {
    const primaryEdu = education[0]!;
    items.push({
      id: "education",
      label: "Education",
      value: `${primaryEdu.qualification} (${primaryEdu.periodDisplay})`,
    });
  }

  if (totalExperienceLabel) {
    items.push({
      id: "experience",
      label: "Verified Experience",
      value: totalExperienceLabel,
    });
  }

  if (profile.preferredWorkArrangement) {
    items.push({
      id: "arrangement",
      label: "Work Arrangement",
      value: profile.preferredWorkArrangement,
    });
  }

  if (
    profile.availabilityStatus !== "hidden" &&
    profile.availabilityStatus !== "unconfigured" &&
    profile.availabilityLabel
  ) {
    items.push({
      id: "availability",
      label: "Availability",
      value: profile.availabilityLabel,
    });
  }

  if (visibility.showContactDetails && details.email) {
    items.push({
      id: "email",
      label: "Direct Email",
      value: details.email,
      href: `mailto:${details.email}`,
    });
  }

  return items;
}

/**
 * Assembles verified professional links from centralized configuration.
 * Strictly omits unconfigured profiles and rejects unsafe protocols.
 */
function isPublicPortfolioUrl(raw: string): boolean {
  if (!isSafeExternalUrl(raw)) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "0.0.0.0" ||
      host.endsWith(".local")
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function buildResumeProfessionalLinks(params: {
  readonly portfolioUrl: string;
  readonly details: VerifiedContactDetails;
  readonly socials: readonly VerifiedSocialLink[];
  readonly projects: readonly ResumeProject[];
  readonly visibility: ResumeVisibilityConfig;
}): readonly ResumeProfessionalLink[] {
  const { portfolioUrl, details, socials, projects, visibility } = params;
  const links: ResumeProfessionalLink[] = [];

  if (isPublicPortfolioUrl(portfolioUrl)) {
    const cleanHost = portfolioUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
    links.push({
      id: "portfolio",
      label: "Portfolio",
      displayValue: cleanHost || portfolioUrl,
      href: portfolioUrl,
      kind: "portfolio",
      isExternal: true,
    });
  }

  if (visibility.showContactDetails && details.email) {
    links.push({
      id: "email",
      label: "Professional Email",
      displayValue: details.email,
      href: `mailto:${details.email}`,
      kind: "email",
      isExternal: false,
    });
  }

  if (visibility.showSocialLinks) {
    for (const social of socials) {
      if (!isSafeExternalUrl(social.href)) continue;
      links.push({
        id: `social-${social.id}`,
        label: social.label,
        displayValue: social.handle ?? social.href.replace(/^https?:\/\//i, ""),
        href: social.href,
        kind: social.id,
        isExternal: true,
      });
    }
  }

  for (const project of projects) {
    if (project.liveUrl && isSafeExternalUrl(project.liveUrl)) {
      links.push({
        id: `demo-${project.slug}`,
        label: `${project.title} — Live Demo`,
        displayValue: project.liveUrl.replace(/^https?:\/\//i, "").replace(/\/+$/, ""),
        href: project.liveUrl,
        kind: "project-demo",
        isExternal: true,
      });
    }
  }

  return links;
}

/**
 * Derives Quick Section Navigation links strictly from sections that actually render.
 * Never generates anchor links pointing to empty or omitted sections (Section 18).
 */
export function deriveResumeSections(params: {
  readonly hasOverview: boolean;
  readonly experienceCount: number;
  readonly skillCategoryCount: number;
  readonly projectCount: number;
  readonly educationCount: number;
  readonly certificationCount: number;
  readonly linkCount: number;
}): readonly ResumeSectionNavItem[] {
  const nav: ResumeSectionNavItem[] = [];

  if (params.hasOverview) {
    nav.push({ id: "overview", label: "Overview", href: "#overview" });
  }
  if (params.experienceCount > 0) {
    nav.push({
      id: "experience",
      label: "Experience",
      href: "#experience",
      count: params.experienceCount,
    });
  }
  if (params.skillCategoryCount > 0) {
    nav.push({ id: "skills", label: "Skills", href: "#skills" });
  }
  if (params.projectCount > 0) {
    nav.push({
      id: "projects",
      label: "Projects",
      href: "#projects",
      count: params.projectCount,
    });
  }
  if (params.educationCount > 0) {
    nav.push({ id: "education", label: "Education", href: "#education" });
  }
  if (params.certificationCount > 0) {
    nav.push({
      id: "certifications",
      label: "Certifications",
      href: "#certifications",
      count: params.certificationCount,
    });
  }
  if (params.linkCount > 0) {
    nav.push({ id: "links", label: "Links", href: "#links" });
  }

  return nav;
}

/**
 * Generates Resume-specific metadata adhering to `resumeConfig.visibility.allowSearchIndexing`.
 */
export function buildResumeMetadata(config: ResumeConfiguration = resumeConfig): Metadata {
  const canonicalPath = config.seo.canonicalPath;
  const fullTitle = `${config.seo.title} — ${siteConfig.name}`;
  const envIndexing = resolveIndexingEnabled();
  const allowIndexing = envIndexing && config.visibility.allowSearchIndexing;

  return {
    title: config.seo.title,
    description: config.seo.description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "profile",
      locale: siteConfig.seo.locale,
      url: buildCanonicalUrl(canonicalPath),
      siteName: siteConfig.name,
      title: fullTitle,
      description: config.seo.description,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: config.seo.description,
    },
    robots: envIndexing
      ? allowIndexing
        ? { index: true, follow: true }
        : { index: false, follow: true }
      : { index: false, follow: false },
  };
}

/**
 * Helper used by `src/app/sitemap.ts` so `/resume` is included strictly when public indexing is enabled.
 */
export function shouldIncludeResumeInSitemap(config: ResumeConfiguration = resumeConfig): boolean {
  return resolveIndexingEnabled() && config.visibility.allowSearchIndexing === true;
}

/**
 * Utility type guard checking whether any certification entries should render.
 */
export function selectVisibleCertifications(
  credentials: readonly PublishedCredential[],
  showCertifications: boolean
): readonly PublishedCredential[] {
  if (!showCertifications) return [];
  return credentials;
}
