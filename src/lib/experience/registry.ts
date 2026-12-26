import { experienceConfig } from "@/config/experience";
import { TECHNOLOGIES } from "@/config/technologies";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { isSafeExternalUrl } from "@/lib/projects/validateProject";
import type {
  ExperienceOrganization,
  ExperiencePublication,
  ProfessionalExperience,
} from "@/types/experience";
import {
  formatExperiencePeriod,
  getExperienceDuration,
  getTotalExperience,
  validatePeriod,
} from "./dates";

export interface ExperienceRegistry {
  organizations: readonly ExperienceOrganization[];
  experiences: readonly ProfessionalExperience[];
  historyComplete: boolean;
}

const PUBLICATION_STATES = new Set(["draft", "review", "approved", "published"]);

const isPublic = (item: ExperiencePublication) =>
  item.contentStatus === "verified" &&
  item.published === true &&
  (item.publicationState === undefined || item.publicationState === "published");

const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isText = (value: string) => typeof value === "string" && value.trim().length > 0;

function formatNavYears(period: ProfessionalExperience["period"]): string {
  const startYear = period.startDate.slice(0, 4);
  if (period.isCurrent) return `${startYear} — Present`;
  const endYear = period.endDate.slice(0, 4);
  return endYear === startYear ? startYear : `${startYear} — ${endYear}`;
}

function getOrganizationInitials(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => /^[a-z0-9]/i.test(word) && !/^(for|and|of|the)$/i.test(word));
  if (words.length === 0) return name.trim().slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return `${words[0]![0]}${words[1]![0]}`.toUpperCase();
}

export function validateExperience(registry: ExperienceRegistry, referenceMonth: string) {
  const errors: string[] = [];
  const companies = new Map<string, ExperienceOrganization>();
  const projects = new Set(
    getPublishedProjects()
      .filter((p) => p.caseStudyStatus !== "draft")
      .map((p) => p.id)
  );
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const entries = new Set<string>();

  function checkPublication(item: ExperiencePublication, path: string) {
    const validState =
      item.publicationState === undefined || PUBLICATION_STATES.has(item.publicationState);
    if (
      !["verified", "draft"].includes(item.contentStatus) ||
      typeof item.published !== "boolean" ||
      !validState ||
      (item.published && !isPublic(item))
    )
      errors.push(`${path}: invalid publication status`);
  }

  for (const org of registry.organizations) {
    const { id, logo, website } = org;
    checkPublication(org, id);
    if (!isSlug(id) || companies.has(id))
      errors.push(`${id}: invalid or duplicate organization ID`);
    companies.set(id, org);
    if (!isPublic(org)) continue;
    if (!isText(org.name)) errors.push(`${id}: company name required`);
    if (website !== undefined && (!website.startsWith("https://") || !isSafeExternalUrl(website)))
      errors.push(`${id}: invalid public HTTPS website`);
    if (logo) {
      const validSrc = logo.devSpecimen
        ? logo.src.startsWith("data:image/svg+xml")
        : new RegExp(
            `^/images/companies/${isSlug(id) ? id : ""}/[a-z0-9-]+[.](svg|webp|png)$`
          ).test(logo.src);
      if (
        !logo.approved ||
        !isText(logo.alt) ||
        !Number.isInteger(logo.width) ||
        !Number.isInteger(logo.height) ||
        logo.width < 1 ||
        logo.height < 1 ||
        !validSrc
      )
        errors.push(`${id}: use an approved local logo with dimensions and alt text`);
    }
  }

  for (const role of registry.experiences) {
    const { id, slug, period, organizationId } = role;
    const issue = (message: string) => errors.push(`${id}: ${message}`);
    checkPublication(role, id);
    if (!isSlug(id) || ids.has(id)) issue("Invalid or duplicate role ID");
    if (!isSlug(slug) || slugs.has(slug)) issue("Invalid or duplicate role slug");
    ids.add(id);
    slugs.add(slug);
    if (!isPublic(role)) continue;
    const company = companies.get(organizationId);
    if (!company || !isPublic(company)) issue("Unknown or unpublished organization");
    if (!isText(role.roleTitle)) issue("Role title required");
    const problem = validatePeriod(period, referenceMonth);
    if (problem) issue(problem);
    const fingerprint = [
      organizationId,
      role.roleTitle?.trim().toLowerCase(),
      period?.startDate,
      period?.endDate,
    ].join("|");
    if (entries.has(fingerprint)) issue("Duplicate employment record");
    entries.add(fingerprint);
    if (
      role.employmentType !== undefined &&
      !Object.hasOwn(experienceConfig.employmentTypes, role.employmentType)
    )
      issue("Invalid employment type");
    if (
      role.workArrangement !== undefined &&
      !Object.hasOwn(experienceConfig.arrangements, role.workArrangement)
    )
      issue("Invalid work arrangement");
    if (role.displayOrder !== undefined && !Number.isSafeInteger(role.displayOrder))
      issue("Invalid display order");
    for (const technology of role.technologyIds ?? []) {
      if (!Object.hasOwn(TECHNOLOGIES, technology)) issue(`Unknown technology ${technology}`);
    }
    for (const project of role.relatedProjectIds ?? []) {
      if (!projects.has(project)) issue(`Unknown or unpublished project ${project}`);
    }
    for (const item of role.responsibilities ?? []) {
      checkPublication(item, `${id} responsibility`);
      if (isPublic(item) && !isText(item.text)) issue("Empty responsibility");
    }
    for (const item of role.contributions ?? []) {
      checkPublication(item, `${id} contribution`);
      if (isPublic(item) && (!isText(item.title) || !isText(item.summary)))
        issue("Incomplete contribution");
    }
    for (const item of role.achievements ?? []) {
      checkPublication(item, `${id} achievement`);
      if (!isPublic(item)) continue;
      if (!isText(item.text) || !isText(item.evidenceId))
        issue("Achievement needs text and evidence");
      const metric = item.measurement;
      if (
        metric &&
        (!metric.approved ||
          ![metric.metric, metric.unit, metric.period].every(isText) ||
          !Number.isFinite(metric.baseline) ||
          !Number.isFinite(metric.result))
      )
        issue("Incomplete or unapproved metric");
    }
  }
  return errors;
}

function compareExperiences(a: ProfessionalExperience, b: ProfessionalExperience) {
  const descending = (first: string, second: string) =>
    first === second ? 0 : first > second ? -1 : 1;
  return (
    Number(b.period.isCurrent) - Number(a.period.isCurrent) ||
    descending(a.period.endDate ?? "", b.period.endDate ?? "") ||
    descending(a.period.startDate, b.period.startDate) ||
    (a.displayOrder ?? Infinity) - (b.displayOrder ?? Infinity) ||
    descending(b.id, a.id)
  );
}

// Strict allowlist. In particular, no evidence pointers, unpublished copy or private notes.
export function getPublishedExperiences(registry: ExperienceRegistry, referenceMonth: string) {
  const errors = validateExperience(registry, referenceMonth);
  if (errors.length) throw new Error(`Invalid professional history:\n${errors.join("\n")}`);
  const projects = getPublishedProjects();
  return registry.experiences
    .filter(isPublic)
    .sort(compareExperiences)
    .map((role) => {
      const company = registry.organizations.find((org) => org.id === role.organizationId)!;
      return {
        id: role.id,
        slug: role.slug,
        anchor: `experience-${role.slug}`,
        featured: role.featured === true,
        roleTitle: role.roleTitle,
        teamName: role.teamName,
        department: role.department,
        company: {
          id: company.id,
          name: company.displayName ?? company.name,
          initials: getOrganizationInitials(company.displayName ?? company.name),
          website: company.website,
          description: role.organizationDescription ?? company.description,
          industry: role.industry ?? company.industry,
          location: company.location,
          logo: company.logo,
        },
        period: role.period,
        dates: formatExperiencePeriod(role.period, referenceMonth)!,
        navYears: formatNavYears(role.period),
        duration: getExperienceDuration(role.period, referenceMonth),
        employment: role.employmentType && experienceConfig.employmentTypes[role.employmentType],
        place: [
          role.location,
          role.workArrangement && experienceConfig.arrangements[role.workArrangement],
        ]
          .filter(Boolean)
          .join(" · "),
        summary: role.summary ?? role.roleDescription,
        responsibilities: role.responsibilities?.filter(isPublic).map((item) => item.text) ?? [],
        contributions:
          role.contributions
            ?.filter(isPublic)
            .map(({ title, summary, technicalContext, verifiedOutcome }) => ({
              title,
              summary,
              technicalContext,
              verifiedOutcome,
            })) ?? [],
        achievements:
          role.achievements
            ?.filter(isPublic)
            .map(({ text, measurement }) => ({ text, measurement })) ?? [],
        technologies: [...new Set(role.technologyIds)].map((id) => TECHNOLOGIES[id].name),
        projects: projects.filter((project) => role.relatedProjectIds?.includes(project.id)),
      };
    });
}

export type PublishedExperience = ReturnType<typeof getPublishedExperiences>[number];

export function getFeaturedExperiences(roles: readonly PublishedExperience[]) {
  const featured = roles.filter((role) => role.featured);
  return (featured.length ? featured : roles).slice(0, experienceConfig.previewLimit);
}

export function getExperiencePageData(registry: ExperienceRegistry, referenceMonth: string) {
  const roles = getPublishedExperiences(registry, referenceMonth);
  const total = getTotalExperience(registry.experiences, referenceMonth, registry.historyComplete);
  return { roles, total, organizationCount: new Set(roles.map((role) => role.company.id)).size };
}

export type ExperiencePageData = ReturnType<typeof getExperiencePageData>;
