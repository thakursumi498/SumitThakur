import { TECHNOLOGIES } from "@/config/technologies";
import type {
  CollaborationPrincipleRecord,
  EngineeringPrincipleRecord,
  ProcessPublicationStatus,
  ProcessStageRecord,
  ProcessValidationIssue,
  ProcessVisual,
  ServiceProcessVariationRecord,
} from "@/types/process";
import type { ServiceDeliverableTier } from "@/types/service";

const KEBAB_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const SAFE_PROCESS_IMAGE_RE =
  /^\/images\/(?:process|services|projects)\/[a-z0-9/_-]+\.(?:webp|png|jpg|jpeg|svg)$/i;
const SAFE_PROCESS_VIDEO_RE =
  /^\/videos\/(?:process|services|projects)\/[a-z0-9/_-]+\.(?:mp4|webm)$/i;

const VALID_STATUSES = new Set<ProcessPublicationStatus>([
  "draft",
  "pending-approval",
  "published",
  "archived",
]);

const VALID_TIERS = new Set<ServiceDeliverableTier>(["typical", "optional", "project-dependent"]);

/** Prohibited commercial guarantees / fabricated claims (Prompt 29 Sections 44, 47, 58, 91) */
const PROHIBITED_PROCESS_CLAIMS: readonly RegExp[] = [
  /\bguaranteed zero (?:bugs|defects)\b/i,
  /\b100%\s*(?:lighthouse|test coverage|uptime|satisfaction)\b/i,
  /\bunlimited (?:meetings|revisions|support)\b/i,
  /\bindefinite maintenance\b/i,
  /\bguaranteed delivery timeline\b/i,
];

export function isSafeProcessMediaSrc(
  src: string | undefined | null,
  kind: "image" | "video",
  allowDevDataUri = false
): boolean {
  if (!src || typeof src !== "string") return false;
  if (kind === "image" && allowDevDataUri && src.startsWith("data:image/svg+xml")) return true;
  if (src.includes("..") || src.includes("\\") || src.includes("\0")) return false;
  return kind === "image" ? SAFE_PROCESS_IMAGE_RE.test(src) : SAFE_PROCESS_VIDEO_RE.test(src);
}

export interface ValidateProcessRegistryInput {
  readonly stages: readonly ProcessStageRecord[];
  readonly variations?: readonly ServiceProcessVariationRecord[];
  readonly engineeringPrinciples?: readonly EngineeringPrincipleRecord[];
  readonly collaborationPrinciples?: readonly CollaborationPrincipleRecord[];
  readonly knownServiceIds?: ReadonlySet<string>;
  readonly knownCapabilityIds?: ReadonlySet<string>;
  readonly knownTechnologyIds?: ReadonlySet<string>;
  readonly knownProjectIds?: ReadonlySet<string>;
}

function validateVisual(
  visual: ProcessVisual,
  stageId: string,
  allowDev: boolean,
  issues: ProcessValidationIssue[],
  knownProjectIds?: ReadonlySet<string>
) {
  if (!VALID_STATUSES.has(visual.publicationStatus)) {
    issues.push({
      scope: "visual",
      recordId: stageId,
      field: "visual.publicationStatus",
      message: `Unsupported visual publicationStatus '${visual.publicationStatus}'.`,
      severity: "error",
    });
  }
  if (!visual.accessibleSummary.trim()) {
    issues.push({
      scope: "visual",
      recordId: stageId,
      field: "visual.accessibleSummary",
      message: "Process visual requires a non-empty accessibleSummary.",
      severity: "error",
    });
  }
  if (visual.relatedProjectId && knownProjectIds && !knownProjectIds.has(visual.relatedProjectId)) {
    issues.push({
      scope: "visual",
      recordId: stageId,
      field: "visual.relatedProjectId",
      message: `Visual references unknown project '${visual.relatedProjectId}'.`,
      severity: "warning",
    });
  }

  switch (visual.type) {
    case "discovery-map":
    case "architecture-diagram":
    case "engineering-workflow": {
      const nodeIds = new Set<string>();
      for (const node of visual.nodes) {
        if (nodeIds.has(node.id)) {
          issues.push({
            scope: "visual",
            recordId: stageId,
            field: "visual.nodes",
            message: `Duplicate diagram node ID '${node.id}'.`,
            severity: "error",
          });
        }
        nodeIds.add(node.id);
      }
      if (visual.type === "discovery-map") {
        nodeIds.add("center");
      }
      for (const conn of visual.connections ?? []) {
        if (!nodeIds.has(conn.from) || !nodeIds.has(conn.to)) {
          issues.push({
            scope: "visual",
            recordId: stageId,
            field: "visual.connections",
            message: `Connection '${conn.from} -> ${conn.to}' references an unknown diagram node.`,
            severity: "error",
          });
        }
        if (conn.from === conn.to) {
          issues.push({
            scope: "visual",
            recordId: stageId,
            field: "visual.connections",
            message: `Self-referencing diagram connection on node '${conn.from}'.`,
            severity: "error",
          });
        }
      }
      break;
    }
    case "approved-image": {
      if (!isSafeProcessMediaSrc(visual.src, "image", allowDev || Boolean(visual.devSpecimen))) {
        issues.push({
          scope: "visual",
          recordId: stageId,
          field: "visual.src",
          message: `Unsafe or invalid process image path '${visual.src}'.`,
          severity: "error",
        });
      }
      if (!visual.alt.trim()) {
        issues.push({
          scope: "visual",
          recordId: stageId,
          field: "visual.alt",
          message: "Approved image visual requires descriptive alt text.",
          severity: "error",
        });
      }
      break;
    }
    case "approved-video": {
      if (!isSafeProcessMediaSrc(visual.src, "video", false)) {
        issues.push({
          scope: "visual",
          recordId: stageId,
          field: "visual.src",
          message: `Unsafe or invalid process video path '${visual.src}'.`,
          severity: "error",
        });
      }
      if (!isSafeProcessMediaSrc(visual.poster, "image", allowDev || Boolean(visual.devSpecimen))) {
        issues.push({
          scope: "visual",
          recordId: stageId,
          field: "visual.poster",
          message: `Unsafe or invalid process video poster '${visual.poster}'.`,
          severity: "error",
        });
      }
      break;
    }
    case "requirements-document":
    case "wireframe-composition":
    case "testing-workflow":
    case "delivery-workflow":
    case "typography":
      break;
  }
}

/**
 * Pure canonical validator for the Process Registry (Prompt 29 Sections 11 & 94).
 */
export function validateProcessRegistry(
  input: ValidateProcessRegistryInput
): readonly ProcessValidationIssue[] {
  const issues: ProcessValidationIssue[] = [];
  const stageIds = new Set<string>();
  const stageSlugs = new Set<string>();
  const techSet = input.knownTechnologyIds ?? new Set(Object.keys(TECHNOLOGIES));

  for (const stage of input.stages) {
    if (stageIds.has(stage.id)) {
      issues.push({
        scope: "stage",
        recordId: stage.id,
        field: "id",
        message: `Duplicate process stage ID '${stage.id}'.`,
        severity: "error",
      });
    }
    stageIds.add(stage.id);

    if (!KEBAB_SLUG_RE.test(stage.slug)) {
      issues.push({
        scope: "stage",
        recordId: stage.id,
        field: "slug",
        message: `Process stage slug '${stage.slug}' must be lowercase kebab-case.`,
        severity: "error",
      });
    }
    if (stageSlugs.has(stage.slug)) {
      issues.push({
        scope: "stage",
        recordId: stage.id,
        field: "slug",
        message: `Duplicate process stage slug '${stage.slug}'.`,
        severity: "error",
      });
    }
    stageSlugs.add(stage.slug);

    if (!VALID_STATUSES.has(stage.publicationStatus)) {
      issues.push({
        scope: "stage",
        recordId: stage.id,
        field: "publicationStatus",
        message: `Unsupported publicationStatus '${stage.publicationStatus}'.`,
        severity: "error",
      });
    }

    if (!Number.isFinite(stage.displayOrder) || stage.displayOrder < 0) {
      issues.push({
        scope: "stage",
        recordId: stage.id,
        field: "displayOrder",
        message: "Stage displayOrder must be a non-negative finite number.",
        severity: "error",
      });
    }

    if (!stage.title.trim() || !stage.summary.trim() || !stage.description.trim()) {
      issues.push({
        scope: "stage",
        recordId: stage.id,
        field: "description",
        message: "Process stage requires non-empty title, summary, and description.",
        severity: "error",
      });
    }

    // Prohibited commercial claim guard
    const combinedCopy = [
      stage.summary,
      stage.description,
      stage.objective ?? "",
      stage.collaborationNotes ?? "",
      ...(stage.activities ?? []).map((a) => `${a.title} ${a.description}`),
      ...(stage.potentialDeliverables ?? []).map((d) => `${d.title} ${d.description}`),
    ].join(" ");
    for (const pattern of PROHIBITED_PROCESS_CLAIMS) {
      if (pattern.test(combinedCopy)) {
        issues.push({
          scope: "stage",
          recordId: stage.id,
          field: "description",
          message: `Unsupported commercial promise matched '${pattern.source}'.`,
          severity: "error",
        });
      }
    }

    // Validate activities
    const activityIds = new Set<string>();
    for (const act of stage.activities ?? []) {
      if (activityIds.has(act.id)) {
        issues.push({
          scope: "activity",
          recordId: stage.id,
          field: "activities",
          message: `Duplicate activity ID '${act.id}'.`,
          severity: "error",
        });
      }
      activityIds.add(act.id);
      if (!VALID_TIERS.has(act.tier)) {
        issues.push({
          scope: "activity",
          recordId: stage.id,
          field: "activities.tier",
          message: `Invalid activity tier '${act.tier}'.`,
          severity: "error",
        });
      }
    }

    // Validate deliverables
    const delivIds = new Set<string>();
    for (const deliv of stage.potentialDeliverables ?? []) {
      if (delivIds.has(deliv.id)) {
        issues.push({
          scope: "deliverable",
          recordId: stage.id,
          field: "potentialDeliverables",
          message: `Duplicate deliverable ID '${deliv.id}'.`,
          severity: "error",
        });
      }
      delivIds.add(deliv.id);
      if (!VALID_TIERS.has(deliv.tier)) {
        issues.push({
          scope: "deliverable",
          recordId: stage.id,
          field: "potentialDeliverables.tier",
          message: `Invalid deliverable tier '${deliv.tier}'.`,
          severity: "error",
        });
      }
    }

    // Validate cross-registry references
    if (input.knownServiceIds) {
      for (const sid of stage.relatedServiceIds ?? []) {
        if (!input.knownServiceIds.has(sid)) {
          issues.push({
            scope: "stage",
            recordId: stage.id,
            field: "relatedServiceIds",
            message: `Unknown service reference '${sid}'.`,
            severity: "warning",
          });
        }
      }
    }
    if (input.knownCapabilityIds) {
      for (const cid of stage.relatedCapabilityIds ?? []) {
        if (!input.knownCapabilityIds.has(cid)) {
          issues.push({
            scope: "stage",
            recordId: stage.id,
            field: "relatedCapabilityIds",
            message: `Unknown capability reference '${cid}'.`,
            severity: "warning",
          });
        }
      }
    }
    for (const tid of stage.relatedTechnologyIds ?? []) {
      if (!techSet.has(tid)) {
        issues.push({
          scope: "stage",
          recordId: stage.id,
          field: "relatedTechnologyIds",
          message: `Unknown technology reference '${tid}'.`,
          severity: "warning",
        });
      }
    }
    if (input.knownProjectIds) {
      for (const pid of stage.relatedProjectIds ?? []) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "stage",
            recordId: stage.id,
            field: "relatedProjectIds",
            message: `Unknown project reference '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }

    if (stage.visual) {
      validateVisual(
        stage.visual,
        stage.id,
        Boolean(stage.devSpecimen),
        issues,
        input.knownProjectIds
      );
    }
  }

  // Validate stage-to-stage relationships after collecting all IDs
  for (const stage of input.stages) {
    for (const nextId of stage.nextStageIds ?? []) {
      if (nextId === stage.id) {
        issues.push({
          scope: "stage",
          recordId: stage.id,
          field: "nextStageIds",
          message: `Stage '${stage.id}' cannot reference itself in nextStageIds.`,
          severity: "error",
        });
      } else if (!stageIds.has(nextId)) {
        issues.push({
          scope: "stage",
          recordId: stage.id,
          field: "nextStageIds",
          message: `Unknown nextStageId '${nextId}'.`,
          severity: "error",
        });
      }
    }
  }

  // Validate service-specific variations
  const variationIds = new Set<string>();
  for (const variation of input.variations ?? []) {
    if (variationIds.has(variation.id)) {
      issues.push({
        scope: "variation",
        recordId: variation.id,
        field: "id",
        message: `Duplicate service process variation ID '${variation.id}'.`,
        severity: "error",
      });
    }
    variationIds.add(variation.id);

    if (input.knownServiceIds && !input.knownServiceIds.has(variation.serviceId)) {
      issues.push({
        scope: "variation",
        recordId: variation.id,
        field: "serviceId",
        message: `Variation references unknown service '${variation.serviceId}'.`,
        severity: "warning",
      });
    }
    for (const sid of [
      ...(variation.includedStageIds ?? []),
      ...(variation.excludedStageIds ?? []),
    ]) {
      if (!stageIds.has(sid)) {
        issues.push({
          scope: "variation",
          recordId: variation.id,
          field: "includedStageIds",
          message: `Variation references unknown stage '${sid}'.`,
          severity: "error",
        });
      }
    }
  }

  // Validate engineering & collaboration principles
  const principleIds = new Set<string>();
  for (const p of [
    ...(input.engineeringPrinciples ?? []),
    ...(input.collaborationPrinciples ?? []),
  ]) {
    if (principleIds.has(p.id)) {
      issues.push({
        scope: "principle",
        recordId: p.id,
        field: "id",
        message: `Duplicate principle ID '${p.id}'.`,
        severity: "error",
      });
    }
    principleIds.add(p.id);
  }

  return issues;
}
