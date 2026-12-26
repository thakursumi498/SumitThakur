import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import type {
  BiographyChapter,
  BiographyContentBlock,
  BiographyMedia,
  BiographyStatement,
  BiographyValidationIssue,
  BiographyValidationResult,
} from "@/types/biography";

const VALID_STATES = new Set(["draft", "review", "approved", "published"]);
const VALID_LAYOUTS = new Set([
  "text-led",
  "text-left-image-right",
  "image-left-text-right",
  "full-width-image",
  "statement",
  "image-pair",
]);
const VALID_THEMES = new Set(["light", "off-white", "dark"]);
const VALID_ASPECTS = new Set(["4:5", "3:4", "4:3", "3:2", "16:10"]);
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LOCAL_IMAGE_RE = /^\/images\/about\/[a-z0-9/_-]+\.(?:webp|avif|png|jpe?g)$/i;
const DEV_SVG_DATA_RE = /^data:image\/svg\+xml;utf8,/i;

function isNonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export function isValidBiographyImageSrc(src: string, allowDevDataUri = false): boolean {
  if (!isNonEmpty(src)) return false;
  if (LOCAL_IMAGE_RE.test(src) && !src.includes("..")) return true;
  if (allowDevDataUri && DEV_SVG_DATA_RE.test(src)) return true;
  return false;
}

function validateMedia(
  media: BiographyMedia,
  chapterId: string,
  fieldPrefix: string,
  allowDevDataUri: boolean,
  errors: BiographyValidationIssue[],
  warnings: BiographyValidationIssue[]
) {
  if (!isNonEmpty(media.id)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.id`,
      message: "Media id is required.",
    });
  }
  if (!isValidBiographyImageSrc(media.src, allowDevDataUri)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.src`,
      message: `Invalid biography image path "${media.src}". Expected /images/about/...`,
    });
  }
  if (!isNonEmpty(media.alt)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.alt`,
      message: "Meaningful alternative text is required for every editorial photograph.",
    });
  }
  if (
    !Number.isInteger(media.width) ||
    media.width < 1 ||
    !Number.isInteger(media.height) ||
    media.height < 1
  ) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.dimensions`,
      message: "Positive integer intrinsic width and height are required.",
    });
  }
  if (!VALID_ASPECTS.has(media.aspectRatio)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.aspectRatio`,
      message: `Unsupported aspect ratio "${media.aspectRatio}".`,
    });
  }
  if (media.approvedForPublication && media.privacyReviewed === false) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.privacyReviewed`,
      message: "Approved publication media must pass privacy & EXIF review.",
    });
  }
  if (!media.approvedForPublication) {
    warnings.push({
      severity: "warning",
      chapterId,
      field: `${fieldPrefix}.approvedForPublication`,
      message: "Unapproved editorial image will be withheld from public rendering.",
    });
  }
}

function validateStatement(
  statement: BiographyStatement,
  chapterId: string,
  fieldPrefix: string,
  errors: BiographyValidationIssue[]
) {
  if (!isNonEmpty(statement.id)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.id`,
      message: "Statement id is required.",
    });
  }
  if (!isNonEmpty(statement.text)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${fieldPrefix}.text`,
      message: "Statement text cannot be empty.",
    });
  }
}

function validateBlock(
  block: BiographyContentBlock,
  chapterId: string,
  index: number,
  publishedProjectIds: Set<string>,
  allowDevDataUri: boolean,
  errors: BiographyValidationIssue[],
  warnings: BiographyValidationIssue[]
) {
  const prefix = `contentBlocks[${index}]`;
  if (!isNonEmpty(block.id)) {
    errors.push({
      severity: "error",
      chapterId,
      field: `${prefix}.id`,
      message: "Block id is required.",
    });
  }

  switch (block.type) {
    case "paragraph":
    case "heading":
      if (!isNonEmpty(block.text)) {
        errors.push({
          severity: "error",
          chapterId,
          field: `${prefix}.text`,
          message: `${block.type} text cannot be empty.`,
        });
      }
      break;
    case "statement":
      validateStatement(block.statement, chapterId, `${prefix}.statement`, errors);
      break;
    case "quotation":
      if (!isNonEmpty(block.text)) {
        errors.push({
          severity: "error",
          chapterId,
          field: `${prefix}.text`,
          message: "Quotation text cannot be empty.",
        });
      }
      if (!block.approvedForPublication) {
        warnings.push({
          severity: "warning",
          chapterId,
          field: `${prefix}.approvedForPublication`,
          message: "Unapproved quotation will be withheld from public rendering.",
        });
      }
      break;
    case "image":
      validateMedia(block.media, chapterId, `${prefix}.media`, allowDevDataUri, errors, warnings);
      break;
    case "imagePair":
      validateMedia(
        block.primary,
        chapterId,
        `${prefix}.primary`,
        allowDevDataUri,
        errors,
        warnings
      );
      validateMedia(
        block.secondary,
        chapterId,
        `${prefix}.secondary`,
        allowDevDataUri,
        errors,
        warnings
      );
      if (block.primary.src === block.secondary.src) {
        errors.push({
          severity: "error",
          chapterId,
          field: `${prefix}.secondary.src`,
          message: "Editorial image pair cannot duplicate the same photograph twice.",
        });
      }
      break;
    case "mediaCaption":
      if (!isNonEmpty(block.text)) {
        errors.push({
          severity: "error",
          chapterId,
          field: `${prefix}.text`,
          message: "Caption text cannot be empty.",
        });
      }
      break;
    case "relatedProjectLink":
      if (!publishedProjectIds.has(block.projectId)) {
        errors.push({
          severity: "error",
          chapterId,
          field: `${prefix}.projectId`,
          message: `Unknown or unpublished project reference "${block.projectId}".`,
        });
      }
      break;
    default: {
      const exhaustive: never = block;
      errors.push({
        severity: "error",
        chapterId,
        field: prefix,
        message: `Unsupported content block type: ${String((exhaustive as { type?: string }).type)}`,
      });
    }
  }
}

export interface ValidateBiographyOptions {
  /** Strictly true only for development specimen fixtures inside /design-system */
  allowDevDataUri?: boolean;
  /** Optional explicit project id allowlist for isolated unit testing */
  publishedProjectIds?: readonly string[];
}

/**
 * Validates biography chapters for structural integrity, publication gates,
 * unique IDs/slugs, deterministic order, approved media, and canonical project references
 * (Prompt 22 Section 46).
 */
export function validateBiography(
  chapters: readonly BiographyChapter[],
  options: ValidateBiographyOptions = {}
): BiographyValidationResult {
  const errors: BiographyValidationIssue[] = [];
  const warnings: BiographyValidationIssue[] = [];
  const allowDevDataUri = Boolean(options.allowDevDataUri);
  const projectIds = new Set(
    options.publishedProjectIds ?? getPublishedProjects().map((project) => project.id)
  );

  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const seenOrders = new Set<number>();

  for (const chapter of chapters) {
    const cid = chapter.id || "<missing-id>";

    if (!isNonEmpty(chapter.id) || !SLUG_RE.test(chapter.id)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "id",
        message: "Chapter id must be lowercase kebab-case.",
      });
    } else if (seenIds.has(chapter.id)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "id",
        message: `Duplicate chapter id "${chapter.id}".`,
      });
    } else {
      seenIds.add(chapter.id);
    }

    if (!isNonEmpty(chapter.slug) || !SLUG_RE.test(chapter.slug)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "slug",
        message: "Chapter slug must be lowercase kebab-case.",
      });
    } else if (seenSlugs.has(chapter.slug)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "slug",
        message: `Duplicate chapter slug "${chapter.slug}".`,
      });
    } else {
      seenSlugs.add(chapter.slug);
    }

    if (!Number.isInteger(chapter.order) || chapter.order < 1) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "order",
        message: "Chapter order must be a positive integer.",
      });
    } else if (seenOrders.has(chapter.order)) {
      warnings.push({
        severity: "warning",
        chapterId: cid,
        field: "order",
        message: `Duplicate chapter order ${chapter.order}; deterministic id tie-breaking will be used.`,
      });
    } else {
      seenOrders.add(chapter.order);
    }

    if (!VALID_STATES.has(chapter.publicationState)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "publicationState",
        message: `Invalid publication state "${chapter.publicationState}".`,
      });
    }

    if (!VALID_LAYOUTS.has(chapter.layout)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "layout",
        message: `Invalid layout "${chapter.layout}".`,
      });
    }

    if (!VALID_THEMES.has(chapter.theme)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "theme",
        message: `Invalid theme "${chapter.theme}".`,
      });
    }

    // Strict publication workflow enforcement
    if (
      chapter.published &&
      (chapter.publicationState !== "published" || !chapter.approvedForPublication)
    ) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "published",
        message:
          "A chapter cannot be published unless publicationState is 'published' and approvedForPublication is true.",
      });
    }

    // Validate related project references even on drafts so broken links are caught early
    for (const projectId of chapter.relatedProjectIds ?? []) {
      if (!projectIds.has(projectId)) {
        errors.push({
          severity: "error",
          chapterId: cid,
          field: "relatedProjectIds",
          message: `Unknown or unpublished project reference "${projectId}".`,
        });
      }
    }

    if (!chapter.published) {
      continue;
    }

    // Published-chapter strict requirements
    if (!isNonEmpty(chapter.title)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "title",
        message: "Published chapter requires a non-empty title.",
      });
    }
    if (!isNonEmpty(chapter.shortTitle)) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "shortTitle",
        message: "Published chapter requires a shortTitle.",
      });
    }

    const hasRenderableBlocks = chapter.contentBlocks.length > 0;
    const hasApprovedStatement = Boolean(
      chapter.statement && chapter.statement.approvedForPublication
    );
    if (!hasRenderableBlocks && !hasApprovedStatement) {
      errors.push({
        severity: "error",
        chapterId: cid,
        field: "contentBlocks",
        message:
          "Published chapter cannot be empty; provide approved content blocks or an approved statement.",
      });
    }

    const seenBlockIds = new Set<string>();
    chapter.contentBlocks.forEach((block, index) => {
      if (seenBlockIds.has(block.id)) {
        errors.push({
          severity: "error",
          chapterId: cid,
          field: `contentBlocks[${index}].id`,
          message: `Duplicate block id "${block.id}" inside chapter "${cid}".`,
        });
      } else {
        seenBlockIds.add(block.id);
      }
      validateBlock(block, cid, index, projectIds, allowDevDataUri, errors, warnings);
    });

    if (chapter.media) {
      validateMedia(chapter.media, cid, "media", allowDevDataUri, errors, warnings);
    }
    if (chapter.secondaryMedia) {
      validateMedia(
        chapter.secondaryMedia,
        cid,
        "secondaryMedia",
        allowDevDataUri,
        errors,
        warnings
      );
      if (chapter.media && chapter.media.src === chapter.secondaryMedia.src) {
        errors.push({
          severity: "error",
          chapterId: cid,
          field: "secondaryMedia.src",
          message: "Secondary chapter media cannot duplicate primary chapter media.",
        });
      }
    }
    if (chapter.statement) {
      validateStatement(chapter.statement, cid, "statement", errors);
      if (!chapter.statement.approvedForPublication) {
        warnings.push({
          severity: "warning",
          chapterId: cid,
          field: "statement.approvedForPublication",
          message: "Unapproved chapter statement will be withheld from public rendering.",
        });
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}
