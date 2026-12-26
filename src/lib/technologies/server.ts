import "server-only";

import {
  engineeringCapabilitiesRecords,
  ownerApprovedRelationships,
  ownerApprovedTechnologies,
} from "@/data/technologies";
import { getPublishedCredentials } from "@/lib/credentials/server";
import { getProfessionalHistory } from "@/lib/experience/server";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import type { PublishedTechnologyGraphData } from "@/types/ecosystem";
import type {
  PublishedSkillsPageData,
  TechnologyRelatedCredential,
  TechnologyRelatedExperience,
  TechnologyRelatedProject,
} from "@/types/technology";
import { getTechnologyGraph } from "./graphSelectors";
import { buildSkillsPageData } from "./selectors";

/**
 * Server-only canonical loader for `/skills` and Homepage `HomeSkillsPreview`.
 *
 * Joins `ownerApprovedTechnologies` & `engineeringCapabilitiesRecords` against published
 * projects, verified roles, and published credentials — automatically deriving reverse
 * relationships without duplicating arrays across modules.
 */
export function getPublishedSkillsData(): PublishedSkillsPageData {
  const publishedProjects = getPublishedProjects();
  const projectMap = new Map<string, TechnologyRelatedProject>();
  const projectUsesByTechId = new Map<string, TechnologyRelatedProject[]>();

  for (const project of publishedProjects) {
    const baseRef: TechnologyRelatedProject = {
      id: project.id,
      slug: project.slug,
      title: project.title,
      category: project.primaryCategory,
      href: `/work/${project.slug}`,
      thumbnailSrc: project.assets.thumbnail?.src ?? project.assets.cover?.src ?? null,
    };
    projectMap.set(project.id, baseRef);
    if (!projectMap.has(project.slug)) {
      projectMap.set(project.slug, baseRef);
    }

    for (const use of project.technologyUses) {
      const list = projectUsesByTechId.get(use.technologyId) ?? [];
      list.push({
        ...baseRef,
        usageSummary: use.usage,
      });
      projectUsesByTechId.set(use.technologyId, list);
    }
  }

  const history = getProfessionalHistory();
  const experienceMap = new Map<string, TechnologyRelatedExperience>();
  const experienceUsesByTechId = new Map<string, TechnologyRelatedExperience[]>();

  for (const role of history.roles) {
    const roleRef: TechnologyRelatedExperience = {
      id: role.id,
      anchor: role.anchor,
      roleTitle: role.roleTitle,
      companyName: role.company.name,
      periodDisplay:
        role.dates.end === null
          ? `${role.dates.start} — Present`
          : role.dates.end === role.dates.start
            ? role.dates.start
            : `${role.dates.start} — ${role.dates.end}`,
      href: `/experience#${role.anchor}`,
    };
    experienceMap.set(role.id, roleRef);

    // Derive reverse linkage whenever a role explicitly references canonical technology IDs
    for (const techName of role.technologies) {
      const normalized = techName.toLowerCase().replace(/[^a-z0-9]/g, "");
      const list = experienceUsesByTechId.get(normalized) ?? [];
      list.push(roleRef);
      experienceUsesByTechId.set(normalized, list);
    }
  }

  const publishedCredentials = getPublishedCredentials();
  const credentialMap = new Map<string, TechnologyRelatedCredential>(
    publishedCredentials.map((cred) => [
      cred.id,
      {
        id: cred.id,
        title: cred.title,
        issuerName: cred.issuer.name,
        verificationUrl: cred.credentialUrl ?? undefined,
      },
    ])
  );

  return buildSkillsPageData({
    technologies: ownerApprovedTechnologies,
    capabilities: engineeringCapabilitiesRecords,
    projectMap,
    projectUsesByTechId,
    experienceMap,
    experienceUsesByTechId,
    credentialMap,
    allowDevSpecimens: false,
  });
}

/**
 * Server-only canonical loader for the Interactive Technology Ecosystem
 * (Prompt 27 Section 13 & 85).
 *
 * Strictly uses owner-approved public technologies and relationships.
 * Private notes and dev specimens never enter the public graph payload.
 */
export function getPublishedTechnologyGraph(
  skillsData?: PublishedSkillsPageData
): PublishedTechnologyGraphData {
  const resolvedSkills = skillsData ?? getPublishedSkillsData();
  return getTechnologyGraph({
    skillsData: resolvedSkills,
    relationships: ownerApprovedRelationships,
    allowDevSpecimens: false,
  });
}
