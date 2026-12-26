import { ACADEMIC_STATUS_LABELS, QUALIFICATION_TYPE_LABELS } from "@/config/credentials";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getProjectCaseStudyHref } from "@/lib/projects/projectListing";
import type {
  EducationRecord,
  PublishedAcademicInstitution,
  PublishedEducationRecord,
} from "@/types/education";
import {
  formatAcademicGrade,
  formatAcademicPeriod,
  isEducationItemPublic,
  validateEducation,
  type EducationRegistry,
} from "./validateEducation";

function sortEducationKey(record: EducationRecord): string {
  if (record.status === "in-progress") {
    return `9999-${record.expectedGraduation ?? record.startDate ?? "0000"}`;
  }
  return record.endDate ?? record.startDate ?? "0000";
}

function compareEducation(a: EducationRecord, b: EducationRecord): number {
  const keyA = sortEducationKey(a);
  const keyB = sortEducationKey(b);
  if (keyA !== keyB) return keyA > keyB ? -1 : 1;
  if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
  return a.id.localeCompare(b.id);
}

/**
 * Pure canonical selector producing public, strictly allowlisted Education records.
 * Strips internalNote and evidenceReference; validates registry integrity before emission.
 */
export function getPublishedEducationRecords(
  registry: EducationRegistry,
  assetExists?: (src: string) => boolean
): readonly PublishedEducationRecord[] {
  const errors = validateEducation(registry);
  if (errors.length > 0) {
    throw new Error(`Invalid education registry:\n${errors.join("\n")}`);
  }

  const instMap = new Map(registry.institutions.map((i) => [i.id, i]));
  const projectMap = new Map(getPublishedProjects().map((p) => [p.id, p]));

  return [...registry.records]
    .filter(isEducationItemPublic)
    .sort(compareEducation)
    .map((rec): PublishedEducationRecord => {
      const rawInst = instMap.get(rec.institutionId)!;
      const logoValid =
        rawInst.logo &&
        rawInst.logo.approvedForPublication &&
        (rawInst.logo.devSpecimen || !assetExists || assetExists(rawInst.logo.src))
          ? rawInst.logo
          : null;

      const institution: PublishedAcademicInstitution = {
        id: rawInst.id,
        slug: rawInst.slug,
        name: rawInst.displayName ?? rawInst.name,
        institutionType: rawInst.institutionType,
        ...(rawInst.website ? { website: rawInst.website } : {}),
        logo: logoValid,
        ...(rawInst.location ? { location: rawInst.location } : {}),
        ...(rawInst.description ? { description: rawInst.description } : {}),
      };

      const period = formatAcademicPeriod(rec)!;
      const relatedProjects = (rec.relatedProjectIds ?? [])
        .map((pid) => projectMap.get(pid))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((p) => ({
          id: p.id,
          slug: p.slug,
          title: p.title,
          category: p.category,
          href: getProjectCaseStudyHref(p),
        }));

      const academicAchievements = (rec.academicAchievements ?? [])
        .filter(isEducationItemPublic)
        .map(({ id, title, issuer, date, description }) => ({
          id,
          title,
          ...(issuer ? { issuer } : {}),
          ...(date ? { date } : {}),
          ...(description ? { description } : {}),
        }));

      const approvedExternalLinks = (rec.approvedExternalLinks ?? [])
        .filter((l) => l.approvedForPublication)
        .map(({ label, href }) => ({ label, href }));

      return {
        id: rec.id,
        slug: rec.slug,
        anchor: `education-${rec.slug}`,
        qualification: rec.qualification,
        qualificationType: rec.qualificationType,
        qualificationTypeLabel: QUALIFICATION_TYPE_LABELS[rec.qualificationType],
        fieldOfStudy: rec.fieldOfStudy,
        ...(rec.specialization ? { specialization: rec.specialization } : {}),
        ...(rec.department ? { department: rec.department } : {}),
        ...(rec.campus ? { campus: rec.campus } : {}),
        ...(rec.educationMode ? { educationMode: rec.educationMode } : {}),
        periodDisplay: period.display,
        ...(period.dateTime ? { periodDateTime: period.dateTime } : {}),
        status: rec.status,
        statusLabel: ACADEMIC_STATUS_LABELS[rec.status],
        ...(rec.location ? { location: rec.location } : {}),
        ...(rec.description ? { description: rec.description } : {}),
        gradeDisplay: formatAcademicGrade(rec),
        academicHighlights: [...(rec.academicHighlights ?? [])],
        relevantCoursework: [...(rec.relevantCoursework ?? [])],
        academicAchievements,
        relatedProjects,
        approvedExternalLinks,
        institution,
        featured: rec.featured,
      };
    });
}

export function getFeaturedEducationRecords(
  records: readonly PublishedEducationRecord[]
): readonly PublishedEducationRecord[] {
  const featured = records.filter((r) => r.featured);
  return featured.length > 0 ? featured : records;
}

export function getEducationById(
  records: readonly PublishedEducationRecord[],
  id: string
): PublishedEducationRecord | null {
  return records.find((r) => r.id === id) ?? null;
}

export function getInstitutionById(
  records: readonly PublishedEducationRecord[],
  institutionId: string
): PublishedAcademicInstitution | null {
  return records.find((r) => r.institution.id === institutionId)?.institution ?? null;
}
