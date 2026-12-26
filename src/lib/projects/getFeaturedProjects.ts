import { PROJECT_REGISTRY } from "@/content/projects";
import type { Project } from "@/types";
import { getPublishedProjects } from "./getPublishedProjects";

/**
 * Returns strictly published featured projects sorted by canonical `displayOrder`.
 */
export function getFeaturedProjects(
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  return getPublishedProjects(collection).filter((project) => project.featured === true);
}

/**
 * Resolves homepage Selected Work projects from centralized featured IDs/slugs
 * with optional count ceiling, always restricted to published projects.
 */
export function getSelectedWorkProjects(
  featuredProjectIds?: readonly string[],
  maxFeaturedProjects?: number,
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  const published = getPublishedProjects(collection);
  let selected: Project[];

  if (featuredProjectIds && featuredProjectIds.length > 0) {
    const byIdOrSlug = featuredProjectIds
      .map((key) => published.find((project) => project.id === key || project.slug === key))
      .filter((item): item is Project => item !== undefined);

    selected = byIdOrSlug.length > 0 ? byIdOrSlug : [...getFeaturedProjects(collection)];
  } else {
    selected = [...getFeaturedProjects(collection)];
  }

  if (typeof maxFeaturedProjects === "number" && maxFeaturedProjects > 0) {
    return selected.slice(0, maxFeaturedProjects);
  }

  return selected;
}
