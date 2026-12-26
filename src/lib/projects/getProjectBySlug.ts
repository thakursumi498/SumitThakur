import { PROJECT_REGISTRY } from "@/content/projects";
import type { Project } from "@/types";
import { getPublishedProjects } from "./getPublishedProjects";

function normalizeSlugInput(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Looks up any project by slug across the full registry (including unpublished entries).
 * Intended for validation, build tooling, and internal inspection only.
 */
export function getProjectBySlug(
  slug: string,
  collection: readonly Project[] = PROJECT_REGISTRY
): Project | undefined {
  if (!slug) return undefined;
  const normalized = normalizeSlugInput(slug);
  return collection.find((project) => project.slug === normalized);
}

/**
 * Public-safe lookup: returns the matching project ONLY when `published === true`.
 * Used by `/work/[slug]/page.tsx`, `generateMetadata`, and public navigation utilities
 * so unpublished drafts can never leak into public routes or metadata.
 */
export function getPublishedProjectBySlug(
  slug: string,
  collection: readonly Project[] = PROJECT_REGISTRY
): Project | undefined {
  if (!slug) return undefined;
  const normalized = normalizeSlugInput(slug);
  return getPublishedProjects(collection).find((project) => project.slug === normalized);
}
