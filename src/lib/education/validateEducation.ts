import { ACADEMIC_STATUS_LABELS, QUALIFICATION_TYPE_LABELS } from "@/config/credentials";
import { parseEmploymentDate } from "@/lib/experience/dates";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { isSafeExternalUrl } from "@/lib/projects/validateProject";
import type { AcademicInstitution, EducationRecord } from "@/types/education";

export interface EducationRegistry {
  institutions: readonly AcademicInstitution[];
  records: readonly EducationRecord[];
}

const VALID_STATES = new Set(["draft", "review", "approved", "published"]);
const VALID_GRADE_FORMATS = new Set(["cgpa", "gpa", "percentage", "classification", "grade"]);
const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isText = (value?: string | null) => typeof value === "string" && value.trim().length > 0;

export function isEducationItemPublic(item: {
  contentStatus: string;
  publicationState: string;
  published: boolean;
  approvedForPublication: boolean;
}): boolean {
  return (
    item.contentStatus === "verified" &&
    item.publicationState === "published" &&
    item.published === true &&
    item.approvedForPublication === true
  );
}

/**
 * Formats an academic period deterministically without timezone shifts.
 * Never fabricates missing start months or converts year-only records to month durations.
 */
export function formatAcademicPeriod(record: EducationRecord): {
  display: string;
  dateTime?: string;
} | null {
  if (record.datePrecision === "batch") {
    if (!isText(record.batchLabel)) return null;
    return { display: record.batchLabel!.trim() };
  }

  const start = parseEmploymentDate(record.startDate);
  if (!start) return null;
  if ((start.month ? "month" : "year") !== record.datePrecision) return null;

  if (record.status === "in-progress") {
    if (isText(record.expectedGraduation)) {
      const expected = parseEmploymentDate(record.expectedGraduation);
      if (!expected) return null;
      return {
        display: `${start.label} — Expected ${expected.label}`,
        dateTime: record.startDate,
      };
    }
    return {
      display: `${start.label} — Present`,
      dateTime: record.startDate,
    };
  }

  if (isText(record.endDate)) {
    const end = parseEmploymentDate(record.endDate);
    if (!end) return null;
    if ((end.month ? "month" : "year") !== record.datePrecision) return null;
    if (record.endDate! < record.startDate!) return null;
    return {
      display: start.label === end.label ? start.label : `${start.label} — ${end.label}`,
      dateTime: record.startDate,
    };
  }

  return {
    display: start.label,
    dateTime: record.startDate,
  };
}

export function formatAcademicGrade(record: EducationRecord): string | null {
  const grade = record.grade;
  if (!grade || !grade.approvedForPublication || !isText(grade.value)) return null;
  if (grade.format === "percentage") {
    const val = grade.value.trim();
    return val.endsWith("%") ? val : `${val}%`;
  }
  if (grade.scale && isText(grade.scale)) {
    const prefix = grade.label
      ? `${grade.label} `
      : grade.format === "cgpa"
        ? "CGPA "
        : grade.format === "gpa"
          ? "GPA "
          : "";
    return `${prefix}${grade.value.trim()} / ${grade.scale.trim()}`;
  }
  return grade.label ? `${grade.label}: ${grade.value.trim()}` : grade.value.trim();
}

export function validateEducation(registry: EducationRegistry): string[] {
  const errors: string[] = [];
  const institutions = new Map<string, AcademicInstitution>();
  const projectIds = new Set(
    getPublishedProjects()
      .filter((p) => p.caseStudyStatus !== "draft")
      .map((p) => p.id)
  );
  const recordIds = new Set<string>();
  const recordSlugs = new Set<string>();

  for (const inst of registry.institutions) {
    if (!isSlug(inst.id) || institutions.has(inst.id)) {
      errors.push(`${inst.id}: invalid or duplicate institution ID`);
    }
    if (!isSlug(inst.slug)) {
      errors.push(`${inst.id}: invalid institution slug`);
    }
    if (!VALID_STATES.has(inst.publicationState)) {
      errors.push(`${inst.id}: invalid institution publicationState`);
    }
    if (inst.published && !isEducationItemPublic(inst)) {
      errors.push(
        `${inst.id}: published institution must be verified, approved, and state=published`
      );
    }
    institutions.set(inst.id, inst);
    if (!isEducationItemPublic(inst)) continue;
    if (!isText(inst.name)) errors.push(`${inst.id}: institution name required`);
    if (
      inst.website !== undefined &&
      (!inst.website.startsWith("https://") || !isSafeExternalUrl(inst.website))
    ) {
      errors.push(`${inst.id}: invalid HTTPS institution website`);
    }
    if (inst.logo) {
      const validSrc = inst.logo.devSpecimen
        ? inst.logo.src.startsWith("data:image/svg+xml")
        : new RegExp(
            `^/images/education/institutions/${isSlug(inst.slug) ? inst.slug : ""}/[a-z0-9-]+[.](svg|webp|png)$`
          ).test(inst.logo.src);
      if (
        !inst.logo.approvedForPublication ||
        !isText(inst.logo.alt) ||
        !Number.isInteger(inst.logo.width) ||
        !Number.isInteger(inst.logo.height) ||
        inst.logo.width < 1 ||
        inst.logo.height < 1 ||
        !validSrc
      ) {
        errors.push(`${inst.id}: invalid institution logo metadata or path`);
      }
    }
  }

  for (const rec of registry.records) {
    const issue = (msg: string) => errors.push(`${rec.id}: ${msg}`);
    if (!isSlug(rec.id) || recordIds.has(rec.id)) issue("invalid or duplicate education ID");
    if (!isSlug(rec.slug) || recordSlugs.has(rec.slug))
      issue("invalid or duplicate education slug");
    recordIds.add(rec.id);
    recordSlugs.add(rec.slug);

    if (!VALID_STATES.has(rec.publicationState)) issue("invalid publicationState");
    if (rec.published && !isEducationItemPublic(rec)) {
      issue("published education record must be verified, approved, and state=published");
    }
    if (!isEducationItemPublic(rec)) continue;

    const inst = institutions.get(rec.institutionId);
    if (!inst || !isEducationItemPublic(inst)) issue("unknown or unpublished institutionId");
    if (!isText(rec.qualification)) issue("qualification title required");
    if (!isText(rec.fieldOfStudy)) issue("fieldOfStudy required");
    if (!Object.hasOwn(QUALIFICATION_TYPE_LABELS, rec.qualificationType)) {
      issue("invalid qualificationType");
    }
    if (!Object.hasOwn(ACADEMIC_STATUS_LABELS, rec.status)) {
      issue("invalid academic status");
    }
    if (rec.status === "in-progress" && isText(rec.endDate)) {
      issue("in-progress qualification cannot have a completed endDate");
    }
    if (rec.status === "completed" && rec.datePrecision !== "batch" && !isText(rec.endDate)) {
      issue("completed qualification with dated precision requires an endDate");
    }
    if (!formatAcademicPeriod(rec)) {
      issue("invalid or contradictory academic date range/precision");
    }
    if (rec.grade) {
      if (!VALID_GRADE_FORMATS.has(rec.grade.format)) issue("invalid grade format");
      if (rec.grade.approvedForPublication && !isText(rec.grade.value)) {
        issue("approved grade must have a non-empty value");
      }
      if (
        (rec.grade.format === "cgpa" || rec.grade.format === "gpa") &&
        rec.grade.approvedForPublication &&
        !isText(rec.grade.scale)
      ) {
        issue("CGPA/GPA grade must store its original grading scale");
      }
    }
    for (const pid of rec.relatedProjectIds ?? []) {
      if (!projectIds.has(pid)) issue(`unknown or unpublished relatedProjectId ${pid}`);
    }
    for (const link of rec.approvedExternalLinks ?? []) {
      if (
        link.approvedForPublication &&
        (!link.href.startsWith("https://") || !isSafeExternalUrl(link.href))
      ) {
        issue(`unsafe external link ${link.href}`);
      }
    }
  }

  return errors;
}
