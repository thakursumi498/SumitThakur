import { FAQ_CATEGORY_MAP } from "@/config/faq";
import type { FAQItemRecord, FAQPublicationStatus, FAQValidationIssue } from "@/types/faq";

const KEBAB_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const VALID_STATUSES = new Set<FAQPublicationStatus>([
  "draft",
  "pending-approval",
  "published",
  "archived",
]);

/** Patterns catching unapproved commercial / SLA / pricing guarantees (Prompt 30 Sections 16 & 75) */
const PROHIBITED_FAQ_CLAIMS: readonly RegExp[] = [
  /\bguaranteed (?:roi|uptime|security|scalability|zero bugs)\b/i,
  /\b100%\s*(?:uptime|security|satisfaction|guarantee)\b/i,
  /\bunlimited (?:revisions|support|meetings)\b/i,
  /\bguaranteed \d+[- ]hour response\b/i,
];

export function isSafeFAQExternalUrl(url: string | undefined | null): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isSafeFAQInternalHref(href: string | undefined | null): boolean {
  if (!href || typeof href !== "string") return false;
  if (!href.startsWith("/") || href.startsWith("//")) return false;
  if (href.includes("..") || href.includes("\\") || href.includes("\0")) return false;
  return true;
}

export interface ValidateFAQRegistryInput {
  readonly items: readonly FAQItemRecord[];
  readonly knownServiceIds?: ReadonlySet<string>;
  readonly knownProjectIds?: ReadonlySet<string>;
  readonly knownProcessStageIds?: ReadonlySet<string>;
}

/**
 * Pure canonical validator for the FAQ Registry (Prompt 30 Sections 9 & 93).
 */
export function validateFAQRegistry(
  input: ValidateFAQRegistryInput
): readonly FAQValidationIssue[] {
  const issues: FAQValidationIssue[] = [];
  const ids = new Set<string>();
  const slugs = new Set<string>();

  for (const item of input.items) {
    if (ids.has(item.id)) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "id",
        message: `Duplicate FAQ ID '${item.id}'.`,
        severity: "error",
      });
    }
    ids.add(item.id);

    if (!KEBAB_SLUG_RE.test(item.slug)) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "slug",
        message: `FAQ slug '${item.slug}' must be lowercase kebab-case.`,
        severity: "error",
      });
    }
    if (slugs.has(item.slug)) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "slug",
        message: `Duplicate FAQ slug '${item.slug}'.`,
        severity: "error",
      });
    }
    slugs.add(item.slug);

    if (!VALID_STATUSES.has(item.publicationStatus)) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "publicationStatus",
        message: `Unsupported FAQ publicationStatus '${item.publicationStatus}'.`,
        severity: "error",
      });
    }

    if (!FAQ_CATEGORY_MAP.has(item.categoryId)) {
      issues.push({
        scope: "category",
        recordId: item.id,
        field: "categoryId",
        message: `Unknown FAQ category '${item.categoryId}'.`,
        severity: "error",
      });
    }

    if (!Number.isFinite(item.displayOrder) || item.displayOrder < 0) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "displayOrder",
        message: "FAQ displayOrder must be a non-negative finite number.",
        severity: "error",
      });
    }

    if (!item.question.trim()) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "question",
        message: "FAQ requires a non-empty question.",
        severity: "error",
      });
    }

    if (!item.answer || item.answer.length === 0) {
      issues.push({
        scope: "faq",
        recordId: item.id,
        field: "answer",
        message: "FAQ requires at least one structured answer block.",
        severity: "error",
      });
    }

    const answerTexts: string[] = [item.question, item.shortAnswer ?? ""];

    for (const block of item.answer ?? []) {
      switch (block.type) {
        case "paragraph":
          if (!block.text.trim()) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: "answer.paragraph",
              message: "Paragraph block cannot be empty.",
              severity: "error",
            });
          }
          answerTexts.push(block.text);
          break;
        case "unordered-list":
        case "ordered-list":
          if (block.items.length === 0) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: `answer.${block.type}`,
              message: "List block requires at least one item.",
              severity: "error",
            });
          }
          answerTexts.push(...block.items);
          break;
        case "internal-link":
          if (!isSafeFAQInternalHref(block.href)) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: "answer.internal-link",
              message: `Unsafe internal link href '${block.href}'.`,
              severity: "error",
            });
          }
          break;
        case "external-link":
          if (!isSafeFAQExternalUrl(block.href)) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: "answer.external-link",
              message: `Unsafe external URL '${block.href}' (must use https://).`,
              severity: "error",
            });
          }
          break;
        case "related-service":
          if (input.knownServiceIds && !input.knownServiceIds.has(block.serviceId)) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: "answer.related-service",
              message: `Answer block references unknown service '${block.serviceId}'.`,
              severity: "warning",
            });
          }
          break;
        case "related-project":
          if (input.knownProjectIds && !input.knownProjectIds.has(block.projectId)) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: "answer.related-project",
              message: `Answer block references unknown project '${block.projectId}'.`,
              severity: "warning",
            });
          }
          break;
        case "related-process-stage":
          if (input.knownProcessStageIds && !input.knownProcessStageIds.has(block.stageId)) {
            issues.push({
              scope: "answer-block",
              recordId: item.id,
              field: "answer.related-process-stage",
              message: `Answer block references unknown process stage '${block.stageId}'.`,
              severity: "warning",
            });
          }
          break;
      }
    }

    const joined = answerTexts.join(" ");
    for (const pattern of PROHIBITED_FAQ_CLAIMS) {
      if (pattern.test(joined)) {
        issues.push({
          scope: "faq",
          recordId: item.id,
          field: "answer",
          message: `Unsupported commercial promise matched '${pattern.source}'.`,
          severity: "error",
        });
      }
    }

    if (input.knownServiceIds) {
      for (const sid of item.relatedServiceIds ?? []) {
        if (!input.knownServiceIds.has(sid)) {
          issues.push({
            scope: "faq",
            recordId: item.id,
            field: "relatedServiceIds",
            message: `Unknown related service '${sid}'.`,
            severity: "warning",
          });
        }
      }
    }
    if (input.knownProjectIds) {
      for (const pid of item.relatedProjectIds ?? []) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "faq",
            recordId: item.id,
            field: "relatedProjectIds",
            message: `Unknown related project '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }
    if (input.knownProcessStageIds) {
      for (const psid of item.relatedProcessStageIds ?? []) {
        if (!input.knownProcessStageIds.has(psid)) {
          issues.push({
            scope: "faq",
            recordId: item.id,
            field: "relatedProcessStageIds",
            message: `Unknown related process stage '${psid}'.`,
            severity: "warning",
          });
        }
      }
    }
  }

  return issues;
}
