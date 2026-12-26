import { VALID_PORTFOLIO_INTERNAL_ROUTES } from "@/config/personal";
import type {
  FutureDirection,
  PersonalContentValidationIssue,
  PersonalInterest,
  PersonalPhilosophy,
  PersonalPhotography,
  PersonalStatement,
  PersonalValue,
  WorkingPrinciple,
} from "@/types/personal";

/** Returns true strictly for safe public HTTPS URLs (rejects javascript:, data:, http:, mailto:). */
export function isSafeExternalHttpsUrl(href: string | undefined | null): boolean {
  if (!href || typeof href !== "string") return false;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

/** Returns true strictly for verified internal portfolio routes or known `/work/<slug>` paths. */
export function isValidInternalRoute(
  href: string | undefined | null,
  knownProjectSlugs?: ReadonlySet<string>
): boolean {
  if (!href || typeof href !== "string" || !href.startsWith("/") || href.startsWith("//")) {
    return false;
  }
  const cleanPath = href.split(/[?#]/)[0] ?? "";
  if (VALID_PORTFOLIO_INTERNAL_ROUTES.has(cleanPath)) {
    return true;
  }
  if (cleanPath.startsWith("/work/") && knownProjectSlugs) {
    const slug = cleanPath.slice("/work/".length);
    return Boolean(slug) && knownProjectSlugs.has(slug);
  }
  return false;
}

/** Validates that a public asset path lives strictly under `/images/` without directory traversal. */
export function isSafePublicPhotoPath(src: string, allowDevDataUri = false): boolean {
  if (!src || typeof src !== "string") return false;
  if (allowDevDataUri && src.startsWith("data:image/svg+xml")) return true;
  if (!src.startsWith("/images/")) return false;
  if (src.includes("..") || src.includes("\\") || src.includes("\0")) return false;
  return true;
}

export function isApprovedForPublication(record: {
  approvalStatus: string;
  published: boolean;
  devSpecimen?: boolean;
}): boolean {
  return record.approvalStatus === "published" && record.published === true && !record.devSpecimen;
}

export function isApprovedPhotoForPublication(
  photo: PersonalPhotography,
  allowDevSpecimens = false
): boolean {
  if (!photo.publicationApproval || !photo.published) return false;
  if (photo.devSpecimen && !allowDevSpecimens) return false;
  if (!photo.alt.trim() || photo.width <= 0 || photo.height <= 0) return false;
  return isSafePublicPhotoPath(photo.src, allowDevSpecimens && Boolean(photo.devSpecimen));
}

export interface ValidatePersonalContentInput {
  readonly philosophy: PersonalPhilosophy | null;
  readonly values: readonly PersonalValue[];
  readonly workingPrinciples: readonly WorkingPrinciple[];
  readonly interests: readonly PersonalInterest[];
  readonly photography: readonly PersonalPhotography[];
  readonly futureDirection: FutureDirection | null;
  readonly signatureStatement: PersonalStatement | null;
  readonly knownProjectIds?: ReadonlySet<string>;
  readonly knownExperienceIds?: ReadonlySet<string>;
  readonly allowDevSpecimens?: boolean;
}

/**
 * Pure validator enforcing unique IDs/slugs, safe HTTPS external links, valid project
 * & experience references, authentic asset dimensions, and strict publication hygiene.
 */
export function validatePersonalContent(
  input: ValidatePersonalContentInput
): readonly PersonalContentValidationIssue[] {
  const issues: PersonalContentValidationIssue[] = [];
  const allowDev = Boolean(input.allowDevSpecimens);

  // 1. Philosophy
  if (input.philosophy) {
    const p = input.philosophy;
    if (!p.headline.trim()) {
      issues.push({
        scope: "philosophy",
        recordId: p.id,
        field: "headline",
        message: "Philosophy headline must not be empty.",
        severity: "error",
      });
    }
    if (p.published && p.approvalStatus !== "published") {
      issues.push({
        scope: "philosophy",
        recordId: p.id,
        field: "approvalStatus",
        message: "Published philosophy record must have approvalStatus='published'.",
        severity: "error",
      });
    }
    if (p.relatedProjectIds && input.knownProjectIds) {
      for (const pid of p.relatedProjectIds) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "philosophy",
            recordId: p.id,
            field: "relatedProjectIds",
            message: `Unknown related project ID '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }
  }

  // 2. Core Values (unique IDs + slugs + references)
  const valueIds = new Set<string>();
  const valueSlugs = new Set<string>();
  for (const val of input.values) {
    if (valueIds.has(val.id)) {
      issues.push({
        scope: "value",
        recordId: val.id,
        field: "id",
        message: `Duplicate value ID '${val.id}'.`,
        severity: "error",
      });
    }
    valueIds.add(val.id);

    if (valueSlugs.has(val.slug)) {
      issues.push({
        scope: "value",
        recordId: val.id,
        field: "slug",
        message: `Duplicate value slug '${val.slug}'.`,
        severity: "error",
      });
    }
    valueSlugs.add(val.slug);

    if (!val.title.trim() || !val.shortStatement.trim()) {
      issues.push({
        scope: "value",
        recordId: val.id,
        field: "title",
        message: "Core value requires both title and shortStatement.",
        severity: "error",
      });
    }
    if (val.published && val.approvalStatus !== "published") {
      issues.push({
        scope: "value",
        recordId: val.id,
        field: "approvalStatus",
        message: "Published core value must have approvalStatus='published'.",
        severity: "error",
      });
    }
    if (val.relatedProjectIds && input.knownProjectIds) {
      for (const pid of val.relatedProjectIds) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "value",
            recordId: val.id,
            field: "relatedProjectIds",
            message: `Unknown related project ID '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }
    if (val.relatedExperienceIds && input.knownExperienceIds) {
      for (const eid of val.relatedExperienceIds) {
        if (!input.knownExperienceIds.has(eid)) {
          issues.push({
            scope: "value",
            recordId: val.id,
            field: "relatedExperienceIds",
            message: `Unknown related experience ID '${eid}'.`,
            severity: "warning",
          });
        }
      }
    }
  }

  // 3. Working Principles
  const principleIds = new Set<string>();
  for (const wp of input.workingPrinciples) {
    if (principleIds.has(wp.id)) {
      issues.push({
        scope: "working-principle",
        recordId: wp.id,
        field: "id",
        message: `Duplicate working principle ID '${wp.id}'.`,
        severity: "error",
      });
    }
    principleIds.add(wp.id);
    if (!wp.title.trim() || !wp.description.trim()) {
      issues.push({
        scope: "working-principle",
        recordId: wp.id,
        field: "title",
        message: "Working principle requires title and description.",
        severity: "error",
      });
    }
    if (wp.relatedProjectIds && input.knownProjectIds) {
      for (const pid of wp.relatedProjectIds) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "working-principle",
            recordId: wp.id,
            field: "relatedProjectIds",
            message: `Unknown related project ID '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }
  }

  // 4. Photography
  const photoIds = new Set<string>();
  for (const photo of input.photography) {
    if (photoIds.has(photo.id)) {
      issues.push({
        scope: "photography",
        recordId: photo.id,
        field: "id",
        message: `Duplicate photograph ID '${photo.id}'.`,
        severity: "error",
      });
    }
    photoIds.add(photo.id);
    if (!photo.alt.trim()) {
      issues.push({
        scope: "photography",
        recordId: photo.id,
        field: "alt",
        message: "Photograph requires descriptive alt text.",
        severity: "error",
      });
    }
    if (photo.width <= 0 || photo.height <= 0) {
      issues.push({
        scope: "photography",
        recordId: photo.id,
        field: "dimensions",
        message: "Photograph requires positive width and height.",
        severity: "error",
      });
    }
    if (!isSafePublicPhotoPath(photo.src, allowDev && Boolean(photo.devSpecimen))) {
      issues.push({
        scope: "photography",
        recordId: photo.id,
        field: "src",
        message: `Unsafe or disallowed photograph path '${photo.src}'.`,
        severity: "error",
      });
    }
  }

  // 5. Personal Interests
  const interestIds = new Set<string>();
  const interestSlugs = new Set<string>();
  for (const interest of input.interests) {
    if (interestIds.has(interest.id)) {
      issues.push({
        scope: "interest",
        recordId: interest.id,
        field: "id",
        message: `Duplicate interest ID '${interest.id}'.`,
        severity: "error",
      });
    }
    interestIds.add(interest.id);

    if (interestSlugs.has(interest.slug)) {
      issues.push({
        scope: "interest",
        recordId: interest.id,
        field: "slug",
        message: `Duplicate interest slug '${interest.slug}'.`,
        severity: "error",
      });
    }
    interestSlugs.add(interest.slug);

    if (
      interest.optionalExternalLink &&
      !isSafeExternalHttpsUrl(interest.optionalExternalLink.href)
    ) {
      issues.push({
        scope: "interest",
        recordId: interest.id,
        field: "optionalExternalLink",
        message: "External interest link must use a valid https:// URL.",
        severity: "error",
      });
    }
    if (interest.imageId && !photoIds.has(interest.imageId)) {
      issues.push({
        scope: "interest",
        recordId: interest.id,
        field: "imageId",
        message: `Referenced photo '${interest.imageId}' was not found in photography registry.`,
        severity: "warning",
      });
    }
  }

  // 6. Future Direction
  if (input.futureDirection) {
    if (!input.futureDirection.headline.trim()) {
      issues.push({
        scope: "future-direction",
        recordId: input.futureDirection.id,
        field: "headline",
        message: "Future direction headline must not be empty.",
        severity: "error",
      });
    }
  }

  // 7. Signature Statement
  if (input.signatureStatement && !input.signatureStatement.statement.trim()) {
    issues.push({
      scope: "statement",
      recordId: input.signatureStatement.id,
      field: "statement",
      message: "Signature statement text must not be empty.",
      severity: "error",
    });
  }

  return issues;
}
