import { PROJECT_REGISTRY } from "@/content/projects";
import type { Project } from "@/types";

export function compareProjectsByDisplayOrder(a: Project, b: Project): number {
  const aOrder =
    Number.isInteger(a.displayOrder) && a.displayOrder >= 0 ? a.displayOrder : Infinity;
  const bOrder =
    Number.isInteger(b.displayOrder) && b.displayOrder >= 0 ? b.displayOrder : Infinity;
  if (aOrder !== bOrder) return aOrder - bOrder;
  return a.id.localeCompare(b.id) || a.slug.localeCompare(b.slug);
}

/**
 * Returns a fresh, deterministically ordered array of published projects only.
 * Never mutates the canonical registry and strictly excludes unpublished projects.
 */
export function getPublishedProjects(
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  return [...collection]
    .filter((project) => project.published === true)
    .sort(compareProjectsByDisplayOrder);
}
