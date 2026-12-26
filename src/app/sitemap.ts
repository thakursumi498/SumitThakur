import type { MetadataRoute } from "next";
import { navigationItems } from "@/config/navigation";
import { resolveIndexingEnabled, seoConfig } from "@/config/seo";
import { getProfessionalHistory } from "@/lib/experience/server";
import { featureFlags } from "@/lib/interactions/feature-flags";
import { getPublishedProjects } from "@/lib/projects";
import { shouldIncludeResumeInSitemap } from "@/lib/resume/selectors";
import { buildCanonicalUrl } from "@/lib/seo/canonical";
import { getPublishedServicesPageData } from "@/lib/services/server";

/**
 * Dynamic XML sitemap consuming canonical portfolio registries (Prompt 17 + Phase 9.1 Section 16).
 *
 * - Returns an empty sitemap on preview / noindex deployments so preview URLs are never advertised.
 * - Includes only public, canonical, indexable routes (strictly excluding draft projects,
 *   unpublished `/experience` or `/services` shells, `/api/*`, `/design-system`, and query variants).
 * - Respects `resumeConfig.visibility.allowSearchIndexing` and `seoConfig.playgroundIndexingEnabled`.
 * - Includes `lastModified` ONLY when an actual verified date exists (never fabricates `new Date()`).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!resolveIndexingEnabled()) {
    return [];
  }

  const staticRoutes: MetadataRoute.Sitemap = navigationItems
    .filter((item) => {
      if (item.id === "experience") return getProfessionalHistory().roles.length > 0;
      if (item.id === "services") return getPublishedServicesPageData().services.length > 0;
      if (item.id === "resume") return shouldIncludeResumeInSitemap();
      if (item.id === "playground") {
        return featureFlags.playgroundEnabled && seoConfig.playgroundIndexingEnabled;
      }
      return true;
    })
    .map((item) => ({
      url: buildCanonicalUrl(item.href),
      changeFrequency: item.href === "/" ? "weekly" : "monthly",
      priority: item.href === "/" ? 1 : item.href === "/work" ? 0.9 : 0.8,
    }));

  const seenUrls = new Set<string>(staticRoutes.map((entry) => entry.url));
  const projectRoutes: MetadataRoute.Sitemap = [];

  for (const project of getPublishedProjects()) {
    const url = buildCanonicalUrl(`/work/${project.slug}`);
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    projectRoutes.push({
      url,
      ...(project.seo.lastModified ? { lastModified: new Date(project.seo.lastModified) } : {}),
      changeFrequency: "monthly",
      priority: project.featured ? 0.85 : 0.75,
    });
  }

  const legalRoutes: MetadataRoute.Sitemap = [
    {
      url: buildCanonicalUrl("/privacy"),
      changeFrequency: "yearly",
      priority: 0.4,
    },
  ];

  return [...staticRoutes, ...projectRoutes, ...legalRoutes];
}
