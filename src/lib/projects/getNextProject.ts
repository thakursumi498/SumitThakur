import { projectNavigationConfig } from "@/config/project-navigation";
import { PROJECT_REGISTRY } from "@/content/projects";
import type { Project, ProjectNavigationContext } from "@/types";
import { getPublishedProjects } from "./getPublishedProjects";

interface NavigationOptions {
  loop?: boolean;
}

const projectSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Use the same display order as the archive. Invalid or duplicate slugs never become links. */
export function getProjectNavigationOrder(
  collection: readonly Project[] = PROJECT_REGISTRY
): readonly Project[] {
  const seen = new Set<string>();
  return getPublishedProjects(collection).filter(({ slug }) => {
    if (!projectSlug.test(slug) || seen.has(slug)) return false;
    seen.add(slug);
    return true;
  });
}

export function getProjectNavigationContext(
  currentSlug: string,
  collection: readonly Project[] = PROJECT_REGISTRY,
  { loop = projectNavigationConfig.loop }: NavigationOptions = {}
): ProjectNavigationContext | null {
  const published = getProjectNavigationOrder(collection);
  const slug = currentSlug.trim().toLowerCase();
  const currentIndex = published.findIndex((project) => project.slug === slug);
  const current = published[currentIndex];
  if (!current) return null;

  const total = published.length;
  const position = currentIndex + 1;
  if (total === 1) return { position, total, previous: null, next: null };

  const previous = published[currentIndex - 1] ?? (loop ? published[total - 1] : null);
  const explicitNext =
    current.nextProjectSlug && current.nextProjectSlug !== current.slug
      ? published.find((project) => project.slug === current.nextProjectSlug)
      : undefined;
  const next = explicitNext ?? published[currentIndex + 1] ?? (loop ? published[0] : null);

  return {
    position,
    total,
    previous: previous ?? null,
    next: next ? { project: next, position: published.indexOf(next) + 1, total } : null,
  };
}

export function getNextProject(
  currentSlug: string,
  collection: readonly Project[] = PROJECT_REGISTRY,
  options?: NavigationOptions
): Project | null {
  return getProjectNavigationContext(currentSlug, collection, options)?.next?.project ?? null;
}

export function getPreviousProject(
  currentSlug: string,
  collection: readonly Project[] = PROJECT_REGISTRY,
  options?: NavigationOptions
): Project | null {
  return getProjectNavigationContext(currentSlug, collection, options)?.previous ?? null;
}
