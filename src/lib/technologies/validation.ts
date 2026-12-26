import { SKILL_CATEGORY_MAP } from "@/config/technologies";
import type {
  EngineeringCapability,
  TechnologyEvidenceRecord,
  TechnologyRecord,
  TechnologyValidationIssue,
} from "@/types/technology";

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const KEBAB_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isSafeTechnologyUrl(href: string | undefined | null): boolean {
  if (!href || typeof href !== "string") return false;
  try {
    const parsed = new URL(href);
    return parsed.protocol === "https:" && Boolean(parsed.hostname);
  } catch {
    return false;
  }
}

export function isValidHexColor(color: string | undefined | null): boolean {
  return typeof color === "string" && HEX_COLOR_RE.test(color.trim());
}

export function isSafeLocalIconPath(src: string | undefined | null): boolean {
  if (!src || typeof src !== "string") return false;
  if (!src.startsWith("/icons/technologies/")) return false;
  if (src.includes("..") || src.includes("\\") || src.includes("\0")) return false;
  return src.endsWith(".svg");
}

export interface ValidateTechnologyRegistryInput {
  readonly technologies: readonly TechnologyRecord[];
  readonly capabilities?: readonly EngineeringCapability[];
  readonly evidence?: readonly TechnologyEvidenceRecord[];
  readonly knownProjectIds?: ReadonlySet<string>;
  readonly knownExperienceIds?: ReadonlySet<string>;
  readonly knownCertificationIds?: ReadonlySet<string>;
}

/**
 * Pure canonical validator for the Technology Registry, Engineering Capabilities,
 * and Technology Evidence Ledger (Prompt 26 Section 17).
 */
export function validateTechnologyRegistry(
  input: ValidateTechnologyRegistryInput
): readonly TechnologyValidationIssue[] {
  const issues: TechnologyValidationIssue[] = [];
  const techIds = new Set<string>();
  const techSlugs = new Set<string>();
  const aliasOwners = new Map<string, string>();

  // Pass 1: unique IDs, slugs, aliases, categories, URLs, colors, icons, approval gates
  for (const tech of input.technologies) {
    if (techIds.has(tech.id)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "id",
        message: `Duplicate technology ID '${tech.id}'.`,
        severity: "error",
      });
    }
    techIds.add(tech.id);

    if (!KEBAB_SLUG_RE.test(tech.slug)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "slug",
        message: `Technology slug '${tech.slug}' must be lowercase kebab-case.`,
        severity: "error",
      });
    }
    if (techSlugs.has(tech.slug)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "slug",
        message: `Duplicate technology slug '${tech.slug}'.`,
        severity: "error",
      });
    }
    techSlugs.add(tech.slug);

    if (!tech.name.trim() || !tech.description.trim()) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "name",
        message: "Technology requires non-empty name and approved description.",
        severity: "error",
      });
    }

    if (tech.published && tech.approvalStatus !== "published") {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "approvalStatus",
        message: "Published technology must have approvalStatus='published'.",
        severity: "error",
      });
    }

    if (!(tech.primaryCategoryId in SKILL_CATEGORY_MAP)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "primaryCategoryId",
        message: `Unknown primary category '${tech.primaryCategoryId}'.`,
        severity: "error",
      });
    }

    if (tech.categoryIds.length === 0) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "categoryIds",
        message: "Technology must belong to at least one canonical category.",
        severity: "error",
      });
    } else {
      if (!tech.categoryIds.includes(tech.primaryCategoryId)) {
        issues.push({
          scope: "technology",
          recordId: tech.id,
          field: "primaryCategoryId",
          message: "primaryCategoryId must be included in categoryIds.",
          severity: "error",
        });
      }
      for (const catId of tech.categoryIds) {
        if (!(catId in SKILL_CATEGORY_MAP)) {
          issues.push({
            scope: "technology",
            recordId: tech.id,
            field: "categoryIds",
            message: `Unknown category reference '${catId}'.`,
            severity: "error",
          });
        }
      }
    }

    if (!isValidHexColor(tech.brandColor)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "brandColor",
        message: `Invalid hex brandColor '${tech.brandColor}'.`,
        severity: "error",
      });
    }

    if (tech.officialUrl && !isSafeTechnologyUrl(tech.officialUrl)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "officialUrl",
        message: `Unsafe officialUrl '${tech.officialUrl}'; must use https://.`,
        severity: "error",
      });
    }

    if (tech.documentationUrl && !isSafeTechnologyUrl(tech.documentationUrl)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "documentationUrl",
        message: `Unsafe documentationUrl '${tech.documentationUrl}'; must use https://.`,
        severity: "error",
      });
    }

    if (!tech.icon.monogram.trim()) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "icon",
        message: "Technology icon requires a non-empty monogram fallback.",
        severity: "error",
      });
    }

    if (tech.icon.type === "local-svg" && !isSafeLocalIconPath(tech.icon.src)) {
      issues.push({
        scope: "technology",
        recordId: tech.id,
        field: "icon.src",
        message: `Local SVG icon '${tech.icon.src ?? ""}' must live under /icons/technologies/*.svg.`,
        severity: "error",
      });
    }

    const seenInRecord = new Set<string>();
    for (const rawAlias of tech.aliases ?? []) {
      const norm = rawAlias.trim().toLowerCase();
      if (!norm) continue;
      if (seenInRecord.has(norm)) {
        issues.push({
          scope: "technology",
          recordId: tech.id,
          field: "aliases",
          message: `Duplicate alias '${norm}' repeated within '${tech.id}'.`,
          severity: "warning",
        });
        continue;
      }
      seenInRecord.add(norm);
      const existingOwner = aliasOwners.get(norm);
      if (existingOwner) {
        issues.push({
          scope: "technology",
          recordId: tech.id,
          field: "aliases",
          message: `Duplicate alias '${norm}' already assigned to '${existingOwner}'.`,
          severity: "warning",
        });
      } else {
        aliasOwners.set(norm, tech.id);
      }
    }

    if (tech.relatedProjectIds && input.knownProjectIds) {
      for (const pid of tech.relatedProjectIds) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "technology",
            recordId: tech.id,
            field: "relatedProjectIds",
            message: `Unknown related project ID '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }

    if (tech.relatedExperienceIds && input.knownExperienceIds) {
      for (const eid of tech.relatedExperienceIds) {
        if (!input.knownExperienceIds.has(eid)) {
          issues.push({
            scope: "technology",
            recordId: tech.id,
            field: "relatedExperienceIds",
            message: `Unknown related experience ID '${eid}'.`,
            severity: "warning",
          });
        }
      }
    }

    if (tech.relatedCertificationIds && input.knownCertificationIds) {
      for (const cid of tech.relatedCertificationIds) {
        if (!input.knownCertificationIds.has(cid)) {
          issues.push({
            scope: "technology",
            recordId: tech.id,
            field: "relatedCertificationIds",
            message: `Unknown related certification ID '${cid}'.`,
            severity: "warning",
          });
        }
      }
    }
  }

  // Pass 2: cross-technology peer relationships
  for (const tech of input.technologies) {
    for (const peerId of tech.relatedTechnologyIds ?? []) {
      if (peerId === tech.id) {
        issues.push({
          scope: "technology",
          recordId: tech.id,
          field: "relatedTechnologyIds",
          message: `Technology '${tech.id}' must not reference itself.`,
          severity: "warning",
        });
      } else if (!techIds.has(peerId)) {
        issues.push({
          scope: "technology",
          recordId: tech.id,
          field: "relatedTechnologyIds",
          message: `Related technology '${peerId}' is missing from registry.`,
          severity: "warning",
        });
      }
    }
  }

  // Pass 3: Engineering Capabilities
  const capIds = new Set<string>();
  for (const cap of input.capabilities ?? []) {
    if (capIds.has(cap.id)) {
      issues.push({
        scope: "capability",
        recordId: cap.id,
        field: "id",
        message: `Duplicate capability ID '${cap.id}'.`,
        severity: "error",
      });
    }
    capIds.add(cap.id);

    if (cap.published && cap.approvalStatus !== "published") {
      issues.push({
        scope: "capability",
        recordId: cap.id,
        field: "approvalStatus",
        message: "Published capability must have approvalStatus='published'.",
        severity: "error",
      });
    }

    if (!(cap.category in SKILL_CATEGORY_MAP)) {
      issues.push({
        scope: "capability",
        recordId: cap.id,
        field: "category",
        message: `Unknown capability category '${cap.category}'.`,
        severity: "error",
      });
    }

    for (const tid of cap.technologyIds) {
      if (!techIds.has(tid)) {
        issues.push({
          scope: "capability",
          recordId: cap.id,
          field: "technologyIds",
          message: `Capability references unknown technology '${tid}'.`,
          severity: "warning",
        });
      }
    }
  }

  // Pass 4: Evidence Records
  for (const ev of input.evidence ?? []) {
    if (!techIds.has(ev.technologyId)) {
      issues.push({
        scope: "evidence",
        recordId: ev.id,
        field: "technologyId",
        message: `Evidence references unknown technology '${ev.technologyId}'.`,
        severity: "warning",
      });
    }
  }

  return issues;
}
