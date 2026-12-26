import type {
  ProjectListing,
  WorkCategoryDefinition,
  WorkCategoryId,
  WorkCategoryWithCount,
  WorkConfig,
  WorkViewMode,
} from "@/types";

export const WORK_VIEW_STORAGE_KEY = "st-work-view-preference";

/**
 * Centralized Work Archive page configuration (Prompt 16 Section 44).
 *
 * - Heading copy is marked `contentStatus: "draft"` for easy editing without touching layout/motion.
 * - Categories map cleanly onto verified overlapping project attributes (`filterCategories`).
 * - Project years stay strictly hidden (`showProjectYears: false`) until verified dates exist.
 */
export const workConfig: WorkConfig = {
  work: {
    heading: "Creating digital experiences that matter.",
    description:
      "Explore selected software engineering, creative development, AI, automation, and digital product projects by Sumit Thakur.",
    closingPrompt: "Have a product, platform, or intelligent system in mind?",
    closingActionLabel: "Start a conversation",
    closingActionHref: "/contact",
    defaultCategory: "all",
    defaultDesktopView: "list",
    defaultMobileView: "grid",
    showCategoryCounts: true,
    showProjectYears: false,
    showColumnLabels: true,
    enableViewPersistence: true,
    enableUrlState: true,
    contentStatus: "draft",
  },
  categories: [
    { id: "all", label: "All", displayOrder: 0, visible: true },
    { id: "full-stack", label: "Full-Stack", displayOrder: 1, visible: true },
    { id: "ai-automation", label: "AI & Automation", displayOrder: 2, visible: true },
    { id: "web-development", label: "Web Development", displayOrder: 3, visible: true },
    { id: "digital-products", label: "Digital Products", displayOrder: 4, visible: true },
  ],
  layout: {
    gridColumns: 2,
    gridGapDesktopPx: 68,
    rowMinHeightPx: 148,
    imageAspectRatio: "4:3",
    containerWidthRem: 84,
  },
  motion: {
    entranceDuration: 0.85,
    entranceLineStagger: 0.075,
    filterDuration: 0.54,
    viewTransitionDuration: 0.66,
    projectRevealDuration: 0.65,
    projectRevealStagger: 0.055,
    imageHoverScale: 1.045,
  },
};

export function isValidWorkCategoryId(
  value: string | null | undefined,
  categories: readonly WorkCategoryDefinition[] = workConfig.categories
): value is WorkCategoryId {
  if (!value) return false;
  return categories.some((category) => category.id === value && category.visible);
}

export function isValidWorkViewMode(value: string | null | undefined): value is WorkViewMode {
  return value === "list" || value === "grid";
}

/**
 * Filters published projects deterministically by active `WorkCategoryId`.
 */
export function filterProjectsByCategory<
  T extends Pick<ProjectListing, "published" | "filterCategories">,
>(projects: readonly T[], categoryId: WorkCategoryId): readonly T[] {
  const published = projects.filter((project) => project.published);
  if (categoryId === "all") {
    return published;
  }
  return published.filter((project) => project.filterCategories.includes(categoryId));
}

/**
 * Computes dynamic category counts from published projects (supporting overlapping categories).
 * Exposes only visible categories containing >= 1 published project (plus `"all"`), unless
 * `includeEmpty` is explicitly enabled (e.g. for dev playground empty-state verification).
 */
export function getWorkCategoriesWithCounts(
  projects: readonly Pick<ProjectListing, "published" | "filterCategories">[],
  options?: {
    categories?: readonly WorkCategoryDefinition[];
    includeEmpty?: boolean;
  }
): readonly WorkCategoryWithCount[] {
  const published = projects.filter((project) => project.published);
  const defs = [...(options?.categories ?? workConfig.categories)]
    .filter((category) => category.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder);

  return defs
    .map((category) => {
      const count =
        category.id === "all"
          ? published.length
          : published.filter((project) =>
              project.filterCategories.includes(category.id as Exclude<WorkCategoryId, "all">)
            ).length;

      return { ...category, count };
    })
    .filter((category) => options?.includeEmpty || category.id === "all" || category.count > 0);
}

export function getWorkCategoryLabel(
  categoryId: WorkCategoryId,
  categories: readonly WorkCategoryDefinition[] = workConfig.categories
): string {
  return categories.find((category) => category.id === categoryId)?.label ?? "All";
}

/** Canonicalize only the shareable archive controls. Tracking and unrelated query fields stay out. */
export function getWorkArchiveHref(search: string): string {
  const query = new URLSearchParams(search);
  const category = query.get("category");
  const view = query.get("view");
  const validQuery = new URLSearchParams();

  if (isValidWorkCategoryId(category) && category !== workConfig.work.defaultCategory) {
    validQuery.set("category", category);
  }
  if (isValidWorkViewMode(view)) validQuery.set("view", view);

  const suffix = validQuery.toString();
  return suffix ? `/work?${suffix}` : "/work";
}
