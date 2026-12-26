import { workConfig } from "@/config/work";
import { PROJECT_REGISTRY } from "@/content/projects";
import type { Project, WorkCategoryDefinition, WorkCategoryId } from "@/types";
import { compareProjectsByDisplayOrder, getPublishedProjects } from "./getPublishedProjects";

/**
 * Returns ALL projects in the canonical registry (including unpublished drafts),
 * sorted deterministically by `displayOrder` without mutating the source array.
 *
 * For public-facing pages, feeds, counts, and sitemaps, prefer `getPublishedProjects()`.
 */
export function getAllProjects(
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  return [...collection].sort(compareProjectsByDisplayOrder);
}

/**
 * Returns published projects matching the given `WorkCategoryId`.
 * `"all"` returns every published project in canonical display order.
 */
export function getProjectsByCategory(
  categoryId: WorkCategoryId,
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  const published = getPublishedProjects(collection);
  if (categoryId === "all") {
    return published;
  }
  return published.filter((project) => project.categories.includes(categoryId));
}

/**
 * Computes deterministic counts per configured category across published projects only.
 */
export function getProjectCategoryCounts(
  collection: readonly Project[] = PROJECT_REGISTRY,
  categories: readonly WorkCategoryDefinition[] = workConfig.categories
): Record<WorkCategoryId, number> {
  const published = getPublishedProjects(collection);
  const counts = {} as Record<WorkCategoryId, number>;

  for (const category of categories) {
    if (category.id === "all") {
      counts[category.id] = published.length;
    } else {
      counts[category.id] = published.filter((project) =>
        project.categories.includes(category.id as Exclude<WorkCategoryId, "all">)
      ).length;
    }
  }

  return counts;
}

/**
 * Returns visible configured categories that contain at least one published project
 * (always retaining `"all"` when configured visible).
 */
export function getProjectCategories(
  collection: readonly Project[] = PROJECT_REGISTRY,
  categories: readonly WorkCategoryDefinition[] = workConfig.categories
): readonly WorkCategoryDefinition[] {
  const counts = getProjectCategoryCounts(collection, categories);
  return [...categories]
    .filter((category) => category.visible)
    .sort((a, b) => a.displayOrder - b.displayOrder)
    .filter((category) => category.id === "all" || (counts[category.id] ?? 0) > 0);
}

/**
 * Returns strictly published related projects for a given slug without leaking private entries.
 */
export function getRelatedProjects(
  slug: string,
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  const published = getPublishedProjects(collection);
  const current = published.find((project) => project.slug === slug);
  if (!current) {
    return [];
  }

  return current.relatedSlugs
    .filter((relatedSlug) => relatedSlug !== current.slug)
    .map((relatedSlug) => published.find((item) => item.slug === relatedSlug))
    .filter((item): item is Project => item !== undefined);
}
