import { TECHNOLOGIES } from "@/config/technologies";
import type {
  ServiceDeliverableTier,
  ServiceMediaAsset,
  ServicePublicationStatus,
  ServiceRecord,
  ServiceValidationIssue,
} from "@/types/service";

const KEBAB_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_MEDIA_SRC_RE =
  /^\/images\/(?:services|projects)\/[a-z0-9/_-]+\.(?:webp|png|jpg|jpeg|svg)$/i;

const VALID_STATUSES = new Set<ServicePublicationStatus>([
  "draft",
  "pending-approval",
  "published",
  "archived",
]);

const VALID_TIERS = new Set<ServiceDeliverableTier>(["typical", "optional", "project-dependent"]);

/** Patterns that indicate unsupported commercial guarantees (Prompt 28 Section 94) */
const PROHIBITED_CLAIM_PATTERNS: readonly RegExp[] = [
  /\bunlimited revisions\b/i,
  /\bguaranteed (?:roi|revenue|growth|results|uptime)\b/i,
  /\b100%\s*(?:uptime|accuracy|satisfaction)\b/i,
  /\benterprise[- ]grade security guarantee\b/i,
];

export function isSafeServiceMediaSrc(
  src: string | undefined | null,
  allowDevDataUri = false
): boolean {
  if (!src || typeof src !== "string") return false;
  if (allowDevDataUri && src.startsWith("data:image/svg+xml")) return true;
  if (src.includes("..") || src.includes("\\") || src.includes("\0")) return false;
  return SAFE_MEDIA_SRC_RE.test(src);
}

export interface ValidateServiceRegistryInput {
  readonly services: readonly ServiceRecord[];
  readonly knownProjectIds?: ReadonlySet<string>;
  readonly knownCapabilityIds?: ReadonlySet<string>;
  readonly knownTechnologyIds?: ReadonlySet<string>;
}

/**
 * Pure canonical validator for the Services Registry (Prompt 28 Section 11 & 97).
 */
export function validateServiceRegistry(
  input: ValidateServiceRegistryInput
): readonly ServiceValidationIssue[] {
  const issues: ServiceValidationIssue[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();
  const techSet = input.knownTechnologyIds ?? new Set(Object.keys(TECHNOLOGIES));

  function validateMedia(
    media: ServiceMediaAsset | undefined,
    recordId: string,
    fieldPrefix: string,
    isDev: boolean
  ) {
    if (!media) return;
    if (!VALID_STATUSES.has(media.publicationStatus)) {
      issues.push({
        scope: "media",
        recordId,
        field: `${fieldPrefix}.publicationStatus`,
        message: `Unsupported media publicationStatus '${media.publicationStatus}'.`,
        severity: "error",
      });
    }
    if (!media.alt.trim()) {
      issues.push({
        scope: "media",
        recordId,
        field: `${fieldPrefix}.alt`,
        message: "Service media requires descriptive alt text.",
        severity: "error",
      });
    }
    if (media.src && !isSafeServiceMediaSrc(media.src, Boolean(isDev || media.devSpecimen))) {
      issues.push({
        scope: "media",
        recordId,
        field: `${fieldPrefix}.src`,
        message: `Unsafe or invalid service media path '${media.src}'.`,
        severity: "error",
      });
    }
    if (
      media.relatedProjectId &&
      input.knownProjectIds &&
      !input.knownProjectIds.has(media.relatedProjectId)
    ) {
      issues.push({
        scope: "media",
        recordId,
        field: `${fieldPrefix}.relatedProjectId`,
        message: `Service media references unknown project '${media.relatedProjectId}'.`,
        severity: "warning",
      });
    }
  }

  for (const service of input.services) {
    if (ids.has(service.id)) {
      issues.push({
        scope: "service",
        recordId: service.id,
        field: "id",
        message: `Duplicate service ID '${service.id}'.`,
        severity: "error",
      });
    }
    ids.add(service.id);

    if (!KEBAB_SLUG_RE.test(service.slug)) {
      issues.push({
        scope: "service",
        recordId: service.id,
        field: "slug",
        message: `Service slug '${service.slug}' must be lowercase kebab-case.`,
        severity: "error",
      });
    }
    if (slugs.has(service.slug)) {
      issues.push({
        scope: "service",
        recordId: service.id,
        field: "slug",
        message: `Duplicate service slug '${service.slug}'.`,
        severity: "error",
      });
    }
    slugs.add(service.slug);

    if (!VALID_STATUSES.has(service.publicationStatus)) {
      issues.push({
        scope: "service",
        recordId: service.id,
        field: "publicationStatus",
        message: `Unsupported publicationStatus '${service.publicationStatus}'.`,
        severity: "error",
      });
    }

    if (!Number.isFinite(service.displayOrder) || service.displayOrder < 0) {
      issues.push({
        scope: "service",
        recordId: service.id,
        field: "displayOrder",
        message: "Service displayOrder must be a non-negative finite number.",
        severity: "error",
      });
    }

    if (!service.title.trim() || !service.summary.trim() || !service.description.trim()) {
      issues.push({
        scope: "service",
        recordId: service.id,
        field: "title",
        message: "Service requires non-empty title, summary, and description.",
        severity: "error",
      });
    }

    // Check prohibited unsupported commercial guarantees in public copy
    const publicCopy = [
      service.summary,
      service.description,
      service.engagementNotes ?? "",
      ...(service.deliverables ?? []).map((d) => `${d.title} ${d.description}`),
    ].join(" ");
    for (const pattern of PROHIBITED_CLAIM_PATTERNS) {
      if (pattern.test(publicCopy)) {
        issues.push({
          scope: "service",
          recordId: service.id,
          field: "description",
          message: `Unsupported commercial guarantee matched '${pattern.source}'.`,
          severity: "error",
        });
      }
    }

    // Deliverable uniqueness & tier validation
    const delivIds = new Set<string>();
    for (const deliv of service.deliverables ?? []) {
      if (delivIds.has(deliv.id)) {
        issues.push({
          scope: "deliverable",
          recordId: service.id,
          field: "deliverables",
          message: `Duplicate deliverable ID '${deliv.id}' in service '${service.id}'.`,
          severity: "error",
        });
      }
      delivIds.add(deliv.id);

      if (!VALID_TIERS.has(deliv.tier)) {
        issues.push({
          scope: "deliverable",
          recordId: service.id,
          field: "deliverables.tier",
          message: `Invalid deliverable tier '${deliv.tier}'.`,
          severity: "error",
        });
      }

      if (!deliv.title.trim() || !deliv.description.trim()) {
        issues.push({
          scope: "deliverable",
          recordId: service.id,
          field: "deliverables",
          message: `Deliverable '${deliv.id}' requires non-empty title and description.`,
          severity: "error",
        });
      }
    }

    for (const tid of service.relatedTechnologyIds ?? []) {
      if (!techSet.has(tid)) {
        issues.push({
          scope: "service",
          recordId: service.id,
          field: "relatedTechnologyIds",
          message: `Unknown technology reference '${tid}'.`,
          severity: "warning",
        });
      }
    }

    if (input.knownCapabilityIds) {
      for (const cid of service.relatedCapabilityIds ?? []) {
        if (!input.knownCapabilityIds.has(cid)) {
          issues.push({
            scope: "service",
            recordId: service.id,
            field: "relatedCapabilityIds",
            message: `Unknown capability reference '${cid}'.`,
            severity: "warning",
          });
        }
      }
    }

    if (input.knownProjectIds) {
      for (const pid of service.relatedProjectIds ?? []) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "service",
            recordId: service.id,
            field: "relatedProjectIds",
            message: `Unknown or unpublished project reference '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }

    validateMedia(service.media, service.id, "media", Boolean(service.devSpecimen));
    validateMedia(service.previewMedia, service.id, "previewMedia", Boolean(service.devSpecimen));
  }

  return issues;
}
