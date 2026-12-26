import { isSectionContentEmpty } from "./caseStudyContent";
import { CONTENT_ID_PATTERN } from "./validateArchitecture";
import { validateProjectContent } from "./validateProjectContent";
import { workConfig } from "@/config/work";
import { PROJECT_REGISTRY } from "@/content/projects";
import {
  SUPPORTED_CASE_STUDY_SECTION_TYPES,
  type CaseStudySection,
  type Project,
  type ProjectCollectionValidationReport,
  type ProjectExternalLink,
  type ProjectImageAsset,
  type ProjectValidationIssue,
  type ProjectValidationResult,
  type ProjectVideoAsset,
  type WorkCategoryId,
} from "@/types";

export { isSectionContentEmpty } from "./caseStudyContent";

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const VALID_CATEGORY_IDS = new Set<string>(
  workConfig.categories
    .filter((category) => category.id !== "all")
    .map((category) => category.id as Exclude<WorkCategoryId, "all">)
);

const SUPPORTED_SECTION_SET = new Set<string>(SUPPORTED_CASE_STUDY_SECTION_TYPES);

/**
 * Validates that an external link URL uses a safe public `https:` or `http:` protocol.
 * Explicitly rejects `javascript:`, `data:`, `vbscript:`, `file:`, credentials-in-URL,
 * malformed strings, and relative paths.
 */
export function isSafeExternalUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl || typeof rawUrl !== "string") {
    return false;
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return false;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    if (!parsed.hostname || parsed.username || parsed.password) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Collects all configured external links from a project for validation or public rendering.
 */
export function collectProjectLinks(project: Project): readonly ProjectExternalLink[] {
  const collected: ProjectExternalLink[] = [];
  const { links } = project;
  if (links.live) collected.push(links.live);
  if (links.demo) collected.push(links.demo);
  if (links.github) collected.push(links.github);
  if (links.documentation) collected.push(links.documentation);
  if (links.appStore) collected.push(links.appStore);
  if (links.playStore) collected.push(links.playStore);
  if (links.other) collected.push(...links.other);
  return collected;
}

/**
 * Returns strictly public, protocol-validated external links safe to render on case study pages.
 */
export function getPublicProjectLinks(project: Project): readonly ProjectExternalLink[] {
  return collectProjectLinks(project).filter(
    (link) =>
      link.visibility === "public" && link.label.trim().length > 0 && isSafeExternalUrl(link.url)
  );
}

/**
 * Resolves the primary circular CTA external link (`live` -> `demo` -> `github`) when valid and public.
 */
export function getPrimaryProjectExternalLink(project: Project): ProjectExternalLink | null {
  const candidates = [project.links.live, project.links.demo, project.links.github];
  for (const candidate of candidates) {
    if (
      candidate &&
      candidate.visibility === "public" &&
      candidate.label.trim().length > 0 &&
      isSafeExternalUrl(candidate.url)
    ) {
      return candidate;
    }
  }
  return null;
}

function isValidThemeColor(value: string): boolean {
  const trimmed = value.trim();
  return HEX_COLOR_REGEX.test(trimmed) || /^var\(--[a-z0-9-]+\)$/i.test(trimmed);
}

function isLocalAssetPath(path: string): boolean {
  return path.startsWith("/") && path[1] !== "/" && !path.includes("\\");
}

function validateImageAsset(
  asset: ProjectImageAsset | null | undefined,
  field: string,
  projectId: string,
  issues: ProjectValidationIssue[],
  allowInlineFixture = false
): void {
  if (!asset) return;

  if (!asset.src || !asset.src.trim()) {
    issues.push({
      severity: "error",
      code: "missing-image-src",
      projectId,
      field: `${field}.src`,
      message: `Image asset at "${field}" is missing a valid src path.`,
    });
  } else if (
    !isLocalAssetPath(asset.src) &&
    !isSafeExternalUrl(asset.src) &&
    !(allowInlineFixture && asset.src.startsWith("data:image/svg+xml;"))
  ) {
    issues.push({
      severity: "error",
      code: "invalid-image-src",
      projectId,
      field: `${field}.src`,
      message: `Image asset src "${asset.src}" must be a root-relative path or safe http(s) URL.`,
    });
  }

  if (!asset.alt || !asset.alt.trim()) {
    issues.push({
      severity: "error",
      code: "missing-image-alt",
      projectId,
      field: `${field}.alt`,
      message: `Image asset at "${field}" must provide meaningful alternative text.`,
    });
  }

  if (
    !Number.isFinite(asset.width) ||
    asset.width <= 0 ||
    !Number.isFinite(asset.height) ||
    asset.height <= 0
  ) {
    issues.push({
      severity: "error",
      code: "invalid-image-dimensions",
      projectId,
      field,
      message: `Image asset at "${field}" must declare positive finite width and height dimensions.`,
    });
  }
}

/**
 * Media-specific validation (Prompt 18 Sections 16, 37–39, 42–43, 48):
 * intrinsic dimensions + alt text on every image, genuine portrait mobile screenshots,
 * no duplicated phone screens, complete multi-device compositions, and accessible video metadata.
 */
function validateMediaSection(
  section: CaseStudySection,
  field: string,
  pid: string,
  issues: ProjectValidationIssue[]
): void {
  const push = (
    severity: ProjectValidationIssue["severity"],
    code: string,
    path: string,
    message: string
  ) => issues.push({ severity, code, projectId: pid, field: path, message });

  switch (section.type) {
    case "single-image":
      validateImageAsset(section.image, `${field}.image`, pid, issues);
      return;
    case "image-grid":
    case "gallery":
    case "asymmetric-media":
      section.images.forEach((img, i) =>
        validateImageAsset(img, `${field}.images[${i}]`, pid, issues)
      );
      return;
    case "challenge":
    case "solution":
      validateImageAsset(section.image, `${field}.image`, pid, issues);
      return;
    case "architecture":
      if (section.diagram) validateImageAsset(section.diagram, `${field}.diagram`, pid, issues);
      return;
    case "laptop":
    case "browser":
    case "tablet":
      validateImageAsset(section.screenshot, `${field}.screenshot`, pid, issues);
      return;
    case "feature-media":
      validateImageAsset(section.image, `${field}.image`, pid, issues);
      return;
    case "phone": {
      const seen = new Set<string>();
      section.screens.forEach((img, i) => {
        validateImageAsset(img, `${field}.screens[${i}]`, pid, issues);
        if (seen.has(img.src)) {
          push(
            "warning",
            "duplicate-phone-screen",
            `${field}.screens[${i}]`,
            `Phone screen "${img.src}" is duplicated; use distinct genuine mobile screens.`
          );
        }
        seen.add(img.src);
        if (img.width > 0 && img.height > 0 && img.width / img.height > 0.9) {
          push(
            "warning",
            "phone-not-portrait",
            `${field}.screens[${i}]`,
            "Phone mockups require genuine portrait mobile screenshots, not desktop captures."
          );
        }
      });
      if (section.screens.length > 3) {
        push(
          "info",
          "phone-screens-truncated",
          field,
          "Only the first 3 phone screens are rendered."
        );
      }
      return;
    }
    case "multi-device":
      validateImageAsset(section.primary, `${field}.primary`, pid, issues);
      validateImageAsset(section.secondary, `${field}.secondary`, pid, issues);
      validateImageAsset(section.tablet, `${field}.tablet`, pid, issues);
      validateImageAsset(section.phone, `${field}.phone`, pid, issues);
      if (section.phone && section.phone.width / Math.max(1, section.phone.height) > 0.9) {
        push(
          "warning",
          "phone-not-portrait",
          `${field}.phone`,
          "Phone mockups require a genuine portrait mobile screenshot."
        );
      }
      return;
    case "full-width-media":
      validateImageAsset(section.image, `${field}.image`, pid, issues);
      if (section.video) validateVideoAsset(section.video, `${field}.video`, pid, issues);
      return;
    case "video":
      validateVideoAsset(section.video, `${field}.video`, pid, issues);
      return;
    default:
      return;
  }
}

function validateVideoAsset(
  video: ProjectVideoAsset,
  field: string,
  pid: string,
  issues: ProjectValidationIssue[]
): void {
  if (!video.src?.trim()) {
    issues.push({
      severity: "error",
      code: "missing-video-src",
      projectId: pid,
      field: `${field}.src`,
      message: "Video asset requires a src path.",
    });
  }
  for (const [key, url] of [
    ["src", video.src],
    ["poster", video.poster],
    ["captionsSrc", video.captionsSrc],
  ] as const) {
    if (url && !isLocalAssetPath(url) && !isSafeExternalUrl(url)) {
      issues.push({
        severity: "error",
        code: "invalid-video-src",
        projectId: pid,
        field: `${field}.${key}`,
        message: "Video URLs must use a local path or a safe http(s) URL.",
      });
    }
  }
  if (
    !Number.isFinite(video.width) ||
    !Number.isFinite(video.height) ||
    !(video.width > 0) ||
    !(video.height > 0)
  ) {
    issues.push({
      severity: "error",
      code: "invalid-video-dimensions",
      projectId: pid,
      field,
      message: "Video asset must declare positive intrinsic width and height.",
    });
  }
  if (video.hasAudio && !video.captionsSrc && !video.transcript) {
    issues.push({
      severity: "warning",
      code: "video-missing-captions",
      projectId: pid,
      field,
      message: "Videos with meaningful audio should provide captions or a transcript.",
    });
  }
  if (!video.hasAudio && !video.description && video.mode !== "decorative") {
    issues.push({
      severity: "info",
      code: "video-missing-description",
      projectId: pid,
      field,
      message: "Silent demonstration videos should provide an accessible description.",
    });
  }
  if (video.mode === "decorative" && video.hasAudio) {
    issues.push({
      severity: "error",
      code: "decorative-video-audio",
      projectId: pid,
      field,
      message: "Decorative loop videos must be silent.",
    });
  }
}

/**
 * Validates a single `Project` against the portfolio's structural, security, asset,
 * and cross-reference contracts (Prompt 17 Section 14).
 */
export function validateProject(
  project: Project,
  allProjects: readonly Project[] = PROJECT_REGISTRY
): ProjectValidationResult {
  const issues: ProjectValidationIssue[] = [];
  const pid = project.id || "(missing-id)";

  // 1. Identity & slug format
  if (!project.id || !project.id.trim()) {
    issues.push({
      severity: "error",
      code: "missing-id",
      projectId: pid,
      field: "id",
      message: "Project must define a stable non-empty id.",
    });
  }

  if (!project.slug || !SLUG_REGEX.test(project.slug)) {
    issues.push({
      severity: "error",
      code: "invalid-slug",
      projectId: pid,
      field: "slug",
      message: `Project slug "${project.slug}" must be lowercase kebab-case (a-z, 0-9, hyphens).`,
    });
  }

  if (!project.title || !project.title.trim()) {
    issues.push({
      severity: "error",
      code: "missing-title",
      projectId: pid,
      field: "title",
      message: "Project title is required.",
    });
  }

  if (!project.summary || !project.summary.trim()) {
    issues.push({
      severity: "error",
      code: "missing-summary",
      projectId: pid,
      field: "summary",
      message: "Project summary is required.",
    });
  }

  // 2. Display order
  if (!Number.isInteger(project.displayOrder) || project.displayOrder < 0) {
    issues.push({
      severity: "error",
      code: "invalid-display-order",
      projectId: pid,
      field: "displayOrder",
      message: `displayOrder (${String(project.displayOrder)}) must be a non-negative integer.`,
    });
  }

  // 3. Categories
  if (project.categories.length === 0) {
    issues.push({
      severity: "error",
      code: "missing-categories",
      projectId: pid,
      field: "categories",
      message: "Project must declare at least one valid Work category.",
    });
  } else {
    for (const category of project.categories) {
      if (!VALID_CATEGORY_IDS.has(category)) {
        issues.push({
          severity: "error",
          code: "invalid-category",
          projectId: pid,
          field: "categories",
          message: `Category "${category}" is not registered in workConfig.categories.`,
        });
      }
    }
  }

  // 4. Publication consistency
  if (typeof project.published !== "boolean") {
    issues.push({
      severity: "error",
      code: "invalid-published",
      projectId: pid,
      field: "published",
      message: "published must be an explicit boolean.",
    });
  }

  if (
    !["completed", "in-progress", "maintained", "archived", "unknown"].includes(project.status) ||
    !["draft", "partial", "complete"].includes(project.caseStudyStatus)
  ) {
    issues.push({
      severity: "error",
      code: "invalid-project-status",
      projectId: pid,
      field: "status",
      message: "Select supported product and editorial lifecycle states.",
    });
  }

  if (project.featured && !project.published) {
    issues.push({
      severity: "warning",
      code: "featured-unpublished",
      projectId: pid,
      field: "featured",
      message:
        "Unpublished project is marked featured; public queries will ignore it until published.",
    });
  }

  if (project.caseStudyStatus === "complete" && project.sections.length === 0) {
    issues.push({
      severity: "warning",
      code: "complete-without-sections",
      projectId: pid,
      field: "caseStudyStatus",
      message: 'caseStudyStatus is "complete" but no case study sections are configured.',
    });
  }

  // 5. Theme validation
  const colorFields: Array<keyof typeof project.theme> = [
    "background",
    "foreground",
    "accent",
    "coverBackground",
    "mediaBackground",
  ];
  for (const key of colorFields) {
    const val = project.theme[key];
    if (!isValidThemeColor(val)) {
      issues.push({
        severity: "error",
        code: "invalid-theme-color",
        projectId: pid,
        field: `theme.${key}`,
        message: `Theme color "${val}" for "${key}" must be a valid hex value or CSS variable token.`,
      });
    }
  }
  if (project.theme.navigationTheme !== "light" && project.theme.navigationTheme !== "dark") {
    issues.push({
      severity: "error",
      code: "invalid-theme-navigation",
      projectId: pid,
      field: "theme.navigationTheme",
      message: 'theme.navigationTheme must be "light" or "dark".',
    });
  }

  // 6. External links security & URL validation
  const allLinks = collectProjectLinks(project);
  for (const link of allLinks) {
    if (!isSafeExternalUrl(link.url)) {
      issues.push({
        severity: "error",
        code: "unsafe-external-url",
        projectId: pid,
        field: `links.${link.type}`,
        message: `External link "${link.label}" has an unsafe or invalid URL ("${link.url}"). Only public http(s) URLs are allowed.`,
      });
    }
    if (!link.label.trim()) {
      issues.push({
        severity: "error",
        code: "missing-link-label",
        projectId: pid,
        field: `links.${link.type}`,
        message: `External link of type "${link.type}" must define a non-empty accessible label.`,
      });
    }
    if (link.visibility !== "public") {
      issues.push({
        severity: "info",
        code: "non-public-link",
        projectId: pid,
        field: `links.${link.type}`,
        message: `Link "${link.label}" is marked "${link.visibility}" and will remain hidden publicly.`,
      });
    }
  }

  // 7. Image and video assets
  if (project.assets.coverVideo)
    validateVideoAsset(project.assets.coverVideo, "assets.coverVideo", pid, issues);
  project.assets.videos.forEach((video, index) =>
    validateVideoAsset(video, `assets.videos[${index}]`, pid, issues)
  );
  const allowInlineFixture = !project.published;
  validateImageAsset(project.assets.thumbnail, "assets.thumbnail", pid, issues, allowInlineFixture);
  validateImageAsset(
    project.assets.hoverPreview,
    "assets.hoverPreview",
    pid,
    issues,
    allowInlineFixture
  );
  validateImageAsset(project.assets.cover, "assets.cover", pid, issues, allowInlineFixture);
  validateImageAsset(project.assets.logo, "assets.logo", pid, issues, allowInlineFixture);
  project.assets.desktopScreenshots.forEach((img, idx) =>
    validateImageAsset(img, `assets.desktopScreenshots[${idx}]`, pid, issues, allowInlineFixture)
  );
  project.assets.mobileScreenshots.forEach((img, idx) =>
    validateImageAsset(img, `assets.mobileScreenshots[${idx}]`, pid, issues, allowInlineFixture)
  );
  project.assets.gallery.forEach((img, idx) =>
    validateImageAsset(img, `assets.gallery[${idx}]`, pid, issues, allowInlineFixture)
  );
  project.assets.architectureDiagrams.forEach((img, idx) =>
    validateImageAsset(img, `assets.architectureDiagrams[${idx}]`, pid, issues, allowInlineFixture)
  );

  if (!project.assets.cover) {
    issues.push({
      severity: "info",
      code: "missing-cover",
      projectId: pid,
      field: "assets.cover",
      message:
        "No verified cover image supplied; case study cover renders honest neutral fallback.",
    });
  }
  if (!project.assets.thumbnail) {
    issues.push({
      severity: "info",
      code: "missing-thumbnail",
      projectId: pid,
      field: "assets.thumbnail",
      message: "No verified listing thumbnail supplied; editorial matte card fallback is active.",
    });
  }

  // 8. Sections validation (unique IDs, supported types, media integrity, empty content warning)
  const seenSectionIds = new Set<string>();
  project.sections.forEach((section, index) => {
    const fieldPrefix = `sections[${index}]`;
    const rawType = (section as { type?: unknown }).type;

    if (!section.id || !section.id.trim()) {
      issues.push({
        severity: "error",
        code: "missing-section-id",
        projectId: pid,
        field: `${fieldPrefix}.id`,
        message: `Section at index ${index} must define a unique non-empty id.`,
      });
    } else if (!CONTENT_ID_PATTERN.test(section.id)) {
      issues.push({
        severity: "error",
        code: "invalid-section-id",
        projectId: pid,
        field: `${fieldPrefix}.id`,
        message: "Use a lowercase kebab-case ID for section anchors.",
      });
    } else if (seenSectionIds.has(section.id)) {
      issues.push({
        severity: "error",
        code: "duplicate-section-id",
        projectId: pid,
        field: `${fieldPrefix}.id`,
        message: `Duplicate section id "${section.id}" within project "${pid}".`,
      });
    } else {
      seenSectionIds.add(section.id);
    }

    if (typeof rawType !== "string" || !SUPPORTED_SECTION_SET.has(rawType)) {
      issues.push({
        severity: "error",
        code: "unsupported-section-type",
        projectId: pid,
        field: `${fieldPrefix}.type`,
        message: `Unsupported case study section type "${String(rawType)}".`,
      });
      return;
    }

    if (!section.hidden && isSectionContentEmpty(section, !project.published)) {
      issues.push({
        severity: "warning",
        code: "empty-section",
        projectId: pid,
        field: fieldPrefix,
        message: `Section "${section.id}" (${section.type}) has no renderable content and will be skipped.`,
      });
    }

    validateMediaSection(section, fieldPrefix, pid, issues);
  });

  validateProjectContent(project, (code, field, message, severity = "error") => {
    issues.push({ severity, code, projectId: pid, field, message });
  });

  // 9. Optional nextProjectSlug cross-reference validation
  if (project.nextProjectSlug) {
    if (project.nextProjectSlug === project.slug) {
      issues.push({
        severity: "error",
        code: "self-next-project",
        projectId: pid,
        field: "nextProjectSlug",
        message: `Project "${pid}" cannot reference itself as nextProjectSlug.`,
      });
    } else {
      const target = allProjects.find((candidate) => candidate.slug === project.nextProjectSlug);
      if (!target) {
        issues.push({
          severity: "error",
          code: "invalid-next-project",
          projectId: pid,
          field: "nextProjectSlug",
          message: `nextProjectSlug "${project.nextProjectSlug}" does not match any project in the registry.`,
        });
      } else if (project.published && !target.published) {
        issues.push({
          severity: "error",
          code: "unpublished-next-project",
          projectId: pid,
          field: "nextProjectSlug",
          message: `Published project "${pid}" references unpublished nextProjectSlug "${target.slug}".`,
        });
      }
    }
  }

  // 10. Optional SEO lastModified date sanity check
  if (project.seo.lastModified && !ISO_DATE_REGEX.test(project.seo.lastModified)) {
    issues.push({
      severity: "error",
      code: "invalid-seo-last-modified",
      projectId: pid,
      field: "seo.lastModified",
      message: `seo.lastModified "${project.seo.lastModified}" must follow YYYY-MM-DD format.`,
    });
  }

  // 11. Informational missing optional metadata (strictly non-blocking)
  if (!project.role && project.services.length === 0) {
    issues.push({
      severity: "info",
      code: "missing-role",
      projectId: pid,
      field: "role",
      message: "Verified role/services metadata not yet provided (omitted publicly).",
    });
  }
  if (!project.year) {
    issues.push({
      severity: "info",
      code: "missing-year",
      projectId: pid,
      field: "year",
      message: "Verified project year not yet provided (omitted publicly).",
    });
  }
  if (project.technologies.length === 0 && project.technologyUses.length === 0) {
    issues.push({
      severity: "info",
      code: "missing-technologies",
      projectId: pid,
      field: "technologies",
      message: "Verified technology stack not yet provided (omitted publicly).",
    });
  }
  if (getPublicProjectLinks(project).length === 0) {
    issues.push({
      severity: "info",
      code: "missing-public-links",
      projectId: pid,
      field: "links",
      message: "No verified public external links configured (Live site CTA omitted).",
    });
  }

  const errors = issues.filter((issue) => issue.severity === "error");
  const warnings = issues.filter((issue) => issue.severity === "warning");
  const info = issues.filter((issue) => issue.severity === "info");

  return {
    projectId: pid,
    slug: project.slug,
    valid: errors.length === 0,
    errors,
    warnings,
    info,
  };
}

/**
 * Validates the entire project collection, including cross-project uniqueness of IDs,
 * slugs, and duplicate display-order warnings.
 */
export function validateProjectsCollection(
  projects: readonly Project[] = PROJECT_REGISTRY
): ProjectCollectionValidationReport {
  const collectionIssues: ProjectValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const seenOrders = new Map<number, string>();

  for (const project of projects) {
    if (project.id) {
      if (seenIds.has(project.id)) {
        collectionIssues.push({
          severity: "error",
          code: "duplicate-id",
          projectId: project.id,
          field: "id",
          message: `Duplicate project id "${project.id}" detected in registry.`,
        });
      }
      seenIds.add(project.id);
    }

    if (project.slug) {
      if (seenSlugs.has(project.slug)) {
        collectionIssues.push({
          severity: "error",
          code: "duplicate-slug",
          projectId: project.id || project.slug,
          field: "slug",
          message: `Duplicate project slug "${project.slug}" detected in registry.`,
        });
      }
      seenSlugs.add(project.slug);
    }

    const existingOrderOwner = seenOrders.get(project.displayOrder);
    if (existingOrderOwner) {
      collectionIssues.push({
        severity: "warning",
        code: "duplicate-display-order",
        projectId: project.id,
        field: "displayOrder",
        message: `displayOrder ${project.displayOrder} is shared with "${existingOrderOwner}"; tie-break falls back to id.`,
      });
    } else {
      seenOrders.set(project.displayOrder, project.id);
    }
  }

  const results = projects.map((project) => validateProject(project, projects));

  const errors = [
    ...collectionIssues.filter((issue) => issue.severity === "error"),
    ...results.flatMap((result) => result.errors),
  ];
  const warnings = [
    ...collectionIssues.filter((issue) => issue.severity === "warning"),
    ...results.flatMap((result) => result.warnings),
  ];
  const info = [
    ...collectionIssues.filter((issue) => issue.severity === "info"),
    ...results.flatMap((result) => result.info),
  ];

  return {
    valid: errors.length === 0,
    totalProjects: projects.length,
    publishedProjects: projects.filter((project) => project.published).length,
    errors,
    warnings,
    info,
    results,
  };
}
