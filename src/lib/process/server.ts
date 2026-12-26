import "server-only";

import { statSync } from "node:fs";
import { join } from "node:path";
import {
  collaborationPrinciplesRegistry,
  engineeringPrinciplesRegistry,
  processProjectEvidenceRegistry,
  processStagesRegistry,
  serviceProcessVariationsRegistry,
} from "@/data/process";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getPublishedServicesPageData } from "@/lib/services/server";
import { getPublishedSkillsData } from "@/lib/technologies/server";
import type { PublishedProcessPageData } from "@/types/process";
import type { ServiceCapabilitySource } from "@/types/service";
import type { PublishedTechnology, TechnologyRelatedProject } from "@/types/technology";
import { buildProcessPageData } from "./selectors";

function existsInPublic(src: string): boolean {
  const cleaned = src.replace(/^\/+/, "");
  return Boolean(
    statSync(join(process.cwd(), "public", cleaned), { throwIfNoEntry: false })?.isFile()
  );
}

/**
 * Server-only canonical loader for `/services#process` (Prompt 29 Sections 11, 86, 92).
 *
 * Strips all `pending-approval`/`draft` methodology entries and private notes server-side,
 * verifying referenced disk assets cleanly.
 */
export function getPublishedProcessPageData(): PublishedProcessPageData {
  const servicesData = getPublishedServicesPageData();
  const skillsData = getPublishedSkillsData();
  const publishedProjectsList = getPublishedProjects();

  const publishedServiceIds = new Set(servicesData.services.map((s) => s.id));
  const techMap = new Map<string, PublishedTechnology>(
    skillsData.technologies.map((t) => [t.id, t])
  );
  const capMap = new Map<string, ServiceCapabilitySource>(
    skillsData.capabilities.map((c) => [
      c.id,
      { id: c.id, title: c.title, description: c.description },
    ])
  );

  const projMap = new Map<string, TechnologyRelatedProject>();
  for (const p of publishedProjectsList) {
    const summary: TechnologyRelatedProject = {
      id: p.id,
      slug: p.slug,
      title: p.title,
      category: p.primaryCategory,
      href: `/work/${p.slug}`,
      thumbnailSrc: p.assets.thumbnail?.src ?? p.assets.cover?.src ?? null,
    };
    projMap.set(p.id, summary);
    if (!projMap.has(p.slug)) projMap.set(p.slug, summary);
  }

  return buildProcessPageData({
    stages: processStagesRegistry,
    variations: serviceProcessVariationsRegistry,
    engineeringPrinciples: engineeringPrinciplesRegistry,
    collaborationPrinciples: collaborationPrinciplesRegistry,
    projectEvidence: processProjectEvidenceRegistry,
    publishedServiceIds,
    publishedCapabilities: capMap,
    publishedTechnologies: techMap,
    publishedProjects: projMap,
    mediaExistsCheck: existsInPublic,
    allowDevSpecimens: false,
  });
}
