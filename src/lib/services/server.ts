import "server-only";

import { statSync } from "node:fs";
import { join } from "node:path";
import { serviceRegistry } from "@/data/services";
import { resolveServerProjectAssets } from "@/lib/assets/server";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getPublishedSkillsData } from "@/lib/technologies/server";
import type {
  PublishedServicesPageData,
  ServiceCapabilitySource,
  ServiceContactOption,
} from "@/types/service";
import type { PublishedTechnology, TechnologyRelatedProject } from "@/types/technology";
import { buildServicesPageData, resolveContactServiceContext } from "./selectors";

function existsInPublic(src: string): boolean {
  const cleaned = src.replace(/^\/+/, "");
  return Boolean(
    statSync(join(process.cwd(), "public", cleaned), { throwIfNoEntry: false })?.isFile()
  );
}

/**
 * Server-only canonical loader for `/services` and Homepage `HomeServicesPreview`
 * (Prompt 28 Sections 7, 8, 86).
 *
 * Joins `serviceRegistry` against published technologies, capabilities, and published
 * projects, verifying disk assets so missing images degrade gracefully without 404s.
 */
export function getPublishedServicesPageData(): PublishedServicesPageData {
  const skillsData = getPublishedSkillsData();
  const publishedProjectsList = getPublishedProjects().map(resolveServerProjectAssets);

  const techMap = new Map<string, PublishedTechnology>(
    skillsData.technologies.map((t) => [t.id, t])
  );
  const capMap = new Map<string, ServiceCapabilitySource>(
    skillsData.capabilities.map((c) => [
      c.id,
      { id: c.id, title: c.title, description: c.description },
    ])
  );

  const projectSummaries: TechnologyRelatedProject[] = publishedProjectsList.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.primaryCategory,
    href: `/work/${p.slug}`,
    thumbnailSrc: p.assets.thumbnail?.src ?? p.assets.cover?.src ?? null,
  }));

  const projMap = new Map<string, TechnologyRelatedProject>();
  for (const proj of projectSummaries) {
    projMap.set(proj.id, proj);
    if (!projMap.has(proj.slug)) projMap.set(proj.slug, proj);
  }

  return buildServicesPageData({
    services: serviceRegistry,
    publishedTechnologies: techMap,
    publishedCapabilities: capMap,
    publishedProjects: projMap,
    allPublishedProjects: projectSummaries,
    mediaExistsCheck: existsInPublic,
    allowDevSpecimens: false,
  });
}

/**
 * Validates `/contact?service=<slug>` against published services on the server.
 */
export function getValidatedContactService(
  rawServiceSlug: string | null | undefined
): ServiceContactOption | null {
  const data = getPublishedServicesPageData();
  return resolveContactServiceContext(data.services, rawServiceSlug);
}
