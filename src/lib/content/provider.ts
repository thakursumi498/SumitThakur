import { filterApprovedTestimonials } from "./selectors";
import type { ContentProviderAdapter, PortfolioContentBundle } from "./types";

/**
 * Creates a read-only `ContentProviderAdapter` backed by any supplied `PortfolioContentBundle`
 * loader (Phase 9.5 Section 34).
 *
 * Keeps pages and tooling decoupled from a specific backend so a future external headless CMS
 * (Sanity, Payload, Contentful) can swap in without modifying UI components or exposing write APIs.
 */
export function createLocalContentProvider(
  loadBundle: () => PortfolioContentBundle | Promise<PortfolioContentBundle>
): ContentProviderAdapter {
  return {
    providerId: "local-ts",
    readOnly: true,
    async getBundle() {
      return await loadBundle();
    },
    async getPublishedProjects() {
      const bundle = await loadBundle();
      return [...bundle.projects]
        .filter((project) => project.published)
        .sort((a, b) => a.displayOrder - b.displayOrder);
    },
    async getProjectBySlug(slug: string) {
      const bundle = await loadBundle();
      return bundle.projects.find((project) => project.published && project.slug === slug) ?? null;
    },
    async getApprovedTestimonials() {
      const bundle = await loadBundle();
      return filterApprovedTestimonials(bundle.testimonials);
    },
  };
}
