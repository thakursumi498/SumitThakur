import "server-only";

import { statSync } from "node:fs";
import { join } from "node:path";
import { personalProfile } from "@/config/profile";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { resolveServerApprovedAvatar, resolveServerProjectAssets } from "@/lib/assets/server";
import { getVerifiedContactDetails, getVerifiedSocialLinks } from "@/lib/contact/contactConfig";
import { getPublishedCredentials } from "@/lib/credentials/server";
import { getPublishedEducationRecords } from "@/lib/education/server";
import { getProfessionalHistory } from "@/lib/experience/server";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getPublishedSkillsData } from "@/lib/technologies/server";
import { absoluteUrl } from "@/lib/utils";
import type { ProfessionalProfile, ResolvedResumeDocument, ResumePageData } from "@/types/resume";
import {
  buildResumeProfessionalLinks,
  buildResumeQuickSummary,
  buildResumeSkillsOverview,
  deriveResumeSections,
  formatResumeFileSize,
  isSafePublicResumePdfPath,
  mapExperiencesToResumeEntries,
  parseResumeViewMode,
  selectResumeProjects,
  selectVisibleCertifications,
} from "./selectors";

function inspectPublicPdf(filePath: string): { exists: boolean; sizeBytes: number | null } {
  if (!isSafePublicResumePdfPath(filePath)) {
    return { exists: false, sizeBytes: null };
  }
  const absolutePath = join(process.cwd(), "public", filePath.replace(/^\/+/, ""));
  const stats = statSync(absolutePath, { throwIfNoEntry: false });
  if (!stats || !stats.isFile() || stats.size <= 0) {
    return { exists: false, sizeBytes: null };
  }
  return { exists: true, sizeBytes: stats.size };
}

function resolveResumeDocument(): ResolvedResumeDocument {
  const docConfig = resumeConfig.document;
  if (!resumeConfig.visibility.showDownloadCv) {
    return {
      filePath: docConfig.filePath,
      downloadFilename: docConfig.downloadFilename,
      status: "unavailable",
      available: false,
      fileSizeBytes: null,
      fileSizeLabel: null,
      lastUpdated: docConfig.lastUpdated,
      draftNotice: null,
    };
  }

  const fileCheck = inspectPublicPdf(docConfig.filePath);
  if (!fileCheck.exists) {
    return {
      filePath: docConfig.filePath,
      downloadFilename: docConfig.downloadFilename,
      status: "unavailable",
      available: false,
      fileSizeBytes: null,
      fileSizeLabel: null,
      lastUpdated: docConfig.lastUpdated,
      draftNotice: null,
    };
  }

  return {
    filePath: docConfig.filePath,
    downloadFilename: docConfig.downloadFilename,
    status: docConfig.status,
    available: true,
    fileSizeBytes: fileCheck.sizeBytes,
    fileSizeLabel: formatResumeFileSize(fileCheck.sizeBytes),
    lastUpdated: docConfig.lastUpdated,
    draftNotice: docConfig.status === "draft" ? docConfig.draftNotice : null,
  };
}

/**
 * Server-side canonical assembler for `/resume` (Phase 7.4).
 *
 * Joins exclusively from existing verified registries — zero duplicate career data,
 * zero fabricated employers/dates/skills/grades, and live on-disk PDF validation so
 * download actions never point to missing files.
 */
export function getResumePageData(rawViewParam?: string | readonly string[]): ResumePageData {
  const visibility = resumeConfig.visibility;
  const initialViewMode = parseResumeViewMode(rawViewParam, visibility.enableRecruiterMode);

  const history = getProfessionalHistory();
  const experiences = mapExperiencesToResumeEntries(history.roles);
  const education = getPublishedEducationRecords();
  const certifications = selectVisibleCertifications(
    getPublishedCredentials(),
    visibility.showCertifications
  );
  const skillsData = getPublishedSkillsData();
  const publishedProjects = getPublishedProjects().map(resolveServerProjectAssets);
  const projects = selectResumeProjects(publishedProjects, visibility.featuredProjectSlugs);
  const details = getVerifiedContactDetails(siteConfig);
  const socials = getVerifiedSocialLinks(siteConfig);

  const verifiedDomains = [
    ...(personalProfile.professionalInterests?.status === "verified"
      ? personalProfile.professionalInterests.value
      : []),
    ...siteConfig.secondaryRoles,
  ];

  const skills = buildResumeSkillsOverview({
    publishedTechnologies: skillsData.technologies,
    verifiedDomains,
  });

  const preferredArrangement =
    resumeConfig.preferredWorkArrangement.status === "verified"
      ? resumeConfig.preferredWorkArrangement.value
      : null;

  const profile: ProfessionalProfile = {
    fullName: siteConfig.name,
    professionalTitle: siteConfig.primaryRole,
    secondaryRoles: siteConfig.secondaryRoles,
    summary: resumeConfig.hero.summary,
    locationDisplay: details.locationDisplay,
    timeZone: details.timezone,
    availabilityStatus: details.availabilityStatus,
    availabilityLabel: details.availabilityLabel,
    preferredWorkArrangement: preferredArrangement,
    portrait: resumeConfig.visibility.showHeroPortrait ? resolveServerApprovedAvatar() : null,
  };

  const document = resolveResumeDocument();
  const quickSummary = buildResumeQuickSummary({
    profile,
    education,
    totalExperienceLabel: history.total,
    details,
    visibility,
  });

  const portfolioCanonicalUrl = absoluteUrl("/");
  const links = buildResumeProfessionalLinks({
    portfolioUrl: portfolioCanonicalUrl,
    details,
    socials,
    projects,
    visibility,
  });

  const sections = deriveResumeSections({
    hasOverview: quickSummary.length > 0,
    experienceCount: experiences.length,
    skillCategoryCount: skills.categories.length,
    projectCount: projects.length,
    educationCount: education.length,
    certificationCount: certifications.length,
    linkCount: links.length,
  });

  const linkedInProfile = visibility.showSocialLinks
    ? (socials.find((item) => item.id === "linkedin") ?? null)
    : null;

  return {
    profile,
    document,
    visibility,
    quickSummary,
    experiences,
    totalExperienceLabel: history.total,
    skills,
    projects,
    education,
    certifications,
    links,
    sections,
    directEmail: visibility.showContactDetails ? details.email : null,
    linkedInUrl: linkedInProfile?.href ?? null,
    portfolioCanonicalUrl,
    initialViewMode,
  };
}
