import { biographyConfig } from "@/config/biography";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import type {
  BiographyChapter,
  BiographyConfiguration,
  BiographyContentBlock,
  BiographyLayoutVariant,
  BiographyMedia,
  BiographyStatement,
  PublishedBiographyChapter,
  PublishedBiographyData,
  ResolvedBiographyProject,
} from "@/types/biography";
import { getBiographyReadingTime } from "./getBiographyReadingTime";
import { isValidBiographyImageSrc } from "./validateBiography";

export interface BuildBiographyOptions {
  config?: BiographyConfiguration;
  darkStatement?: BiographyStatement | null;
  darkStatementAfterIndex?: number;
  /** Strictly true only inside development playground specimens */
  allowDevDataUri?: boolean;
  /** Optional filesystem verification callback provided by server.ts */
  mediaExists?: (src: string) => boolean;
}

function sanitizeMedia(
  media: BiographyMedia | null | undefined,
  allowDevDataUri: boolean,
  mediaExists?: (src: string) => boolean
): BiographyMedia | null {
  if (!media || !media.approvedForPublication || media.privacyReviewed === false) {
    return null;
  }
  if (!isValidBiographyImageSrc(media.src, allowDevDataUri)) {
    return null;
  }
  if (media.width < 1 || media.height < 1 || !media.alt.trim()) {
    return null;
  }
  if (!media.src.startsWith("data:") && mediaExists && !mediaExists(media.src)) {
    return null;
  }
  return {
    id: media.id,
    src: media.src,
    alt: media.alt.trim(),
    width: media.width,
    height: media.height,
    aspectRatio: media.aspectRatio,
    objectPosition: media.objectPosition ?? "50% 35%",
    treatment: media.treatment ?? "natural",
    caption: media.caption?.trim() || undefined,
    location: media.location?.trim() || undefined,
    year: media.year?.trim() || undefined,
    credit: media.credit?.trim() || undefined,
    approvedForPublication: true,
    privacyReviewed: true,
  };
}

function sanitizeStatement(
  statement: BiographyStatement | null | undefined
): BiographyStatement | null {
  if (!statement || !statement.approvedForPublication || !statement.text.trim()) {
    return null;
  }
  return {
    id: statement.id,
    text: statement.text.trim(),
    eyebrow: statement.eyebrow?.trim() || undefined,
    supportingNote: statement.supportingNote?.trim() || undefined,
    attribution: statement.attribution?.trim() || undefined,
    theme: statement.theme ?? "light",
    enableScrollEmphasis: statement.enableScrollEmphasis ?? true,
    showWordmark: statement.showWordmark ?? false,
    approvedForPublication: true,
  };
}

function resolveEffectiveLayout(
  requested: BiographyLayoutVariant,
  media: BiographyMedia | null,
  secondaryMedia: BiographyMedia | null,
  statement: BiographyStatement | null
): BiographyLayoutVariant {
  if (requested === "image-pair") {
    if (media && secondaryMedia && media.src !== secondaryMedia.src) {
      return "image-pair";
    }
    return media ? "text-left-image-right" : "text-led";
  }

  if (
    requested === "text-left-image-right" ||
    requested === "image-left-text-right" ||
    requested === "full-width-image"
  ) {
    return media ? requested : "text-led";
  }

  if (requested === "statement") {
    return statement ? "statement" : "text-led";
  }

  return "text-led";
}

/**
 * Pure server-side publication filter & sanitizer for biography chapters (Prompt 22 Sections 46–47).
 *
 * - Strictly excludes `draft`, `review`, `approved` (not yet `published`), or unapproved chapters.
 * - Strips all internal verification notes, unapproved photography, unapproved quotations/statements,
 *   and references to unknown or unpublished projects.
 * - Automatically degrades missing-photography layouts cleanly to `"text-led"`.
 * - Deterministically orders published chapters by `order` (with stable `id` tie-breaking) and
 *   calculates tabular chapter numbers `"01"`..`"NN"`.
 */
export function buildPublishedBiography(
  rawChapters: readonly BiographyChapter[],
  options: BuildBiographyOptions = {}
): PublishedBiographyData {
  const config = options.config ?? biographyConfig;
  const allowDevDataUri = Boolean(options.allowDevDataUri);
  const projectMap = new Map(getPublishedProjects().map((project) => [project.id, project]));

  if (!config.enabled) {
    return {
      enabled: false,
      heading: config.heading,
      chapters: [],
      darkStatement: null,
      darkStatementAfterIndex: 0,
      readingTime: null,
      showNavigation: false,
      showProgress: false,
      showNumbers: config.navigation.showNumbers,
      stickyNavigation: config.navigation.sticky,
      conclusion: null,
    };
  }

  const eligible = rawChapters
    .filter(
      (chapter) =>
        chapter.published === true &&
        chapter.publicationState === "published" &&
        chapter.approvedForPublication === true &&
        chapter.title.trim().length > 0 &&
        chapter.slug.trim().length > 0
    )
    .slice()
    .sort((a, b) => (a.order !== b.order ? a.order - b.order : a.id.localeCompare(b.id)));

  const publishedChapters: PublishedBiographyChapter[] = [];

  for (const chapter of eligible) {
    const primaryMedia = sanitizeMedia(chapter.media, allowDevDataUri, options.mediaExists);
    const secondaryRaw = sanitizeMedia(
      chapter.secondaryMedia,
      allowDevDataUri,
      options.mediaExists
    );
    const secondaryMedia =
      secondaryRaw && primaryMedia && secondaryRaw.src !== primaryMedia.src ? secondaryRaw : null;
    const chapterStatement = sanitizeStatement(chapter.statement);

    const sanitizedBlocks: BiographyContentBlock[] = [];
    const inlineProjectIds = new Set<string>();

    for (const block of chapter.contentBlocks) {
      switch (block.type) {
        case "paragraph":
        case "heading":
          if (block.text.trim()) {
            sanitizedBlocks.push({ ...block, text: block.text.trim() });
          }
          break;
        case "statement": {
          const validStatement = sanitizeStatement(block.statement);
          if (validStatement) {
            sanitizedBlocks.push({ type: "statement", id: block.id, statement: validStatement });
          }
          break;
        }
        case "quotation":
          if (block.approvedForPublication && block.text.trim()) {
            sanitizedBlocks.push({
              ...block,
              text: block.text.trim(),
              attribution: block.attribution?.trim() || undefined,
            });
          }
          break;
        case "image": {
          const validImg = sanitizeMedia(block.media, allowDevDataUri, options.mediaExists);
          if (validImg) {
            sanitizedBlocks.push({
              type: "image",
              id: block.id,
              media: validImg,
              fullWidth: block.fullWidth,
            });
          }
          break;
        }
        case "imagePair": {
          const p = sanitizeMedia(block.primary, allowDevDataUri, options.mediaExists);
          const s = sanitizeMedia(block.secondary, allowDevDataUri, options.mediaExists);
          if (p && s && p.src !== s.src) {
            sanitizedBlocks.push({
              type: "imagePair",
              id: block.id,
              primary: p,
              secondary: s,
              ratio: block.ratio ?? "60:40",
              verticalOffset: block.verticalOffset ?? true,
            });
          } else if (p) {
            sanitizedBlocks.push({ type: "image", id: block.id, media: p });
          }
          break;
        }
        case "mediaCaption":
          if (block.text.trim()) {
            sanitizedBlocks.push({
              ...block,
              text: block.text.trim(),
              meta: block.meta?.trim() || undefined,
            });
          }
          break;
        case "relatedProjectLink":
          if (projectMap.has(block.projectId)) {
            inlineProjectIds.add(block.projectId);
            sanitizedBlocks.push(block);
          }
          break;
      }
    }

    if (sanitizedBlocks.length === 0 && !chapterStatement) {
      continue;
    }

    const relatedProjects: ResolvedBiographyProject[] = [];
    const seenRelated = new Set<string>();
    for (const projectId of chapter.relatedProjectIds ?? []) {
      if (seenRelated.has(projectId) || inlineProjectIds.has(projectId)) continue;
      const project = projectMap.get(projectId);
      if (!project) continue;
      seenRelated.add(projectId);
      relatedProjects.push({
        id: project.id,
        slug: project.slug,
        title: project.title,
        category: project.primaryCategory,
        href: `/work/${project.slug}`,
      });
    }

    const chapterIndex = publishedChapters.length + 1;
    const formattedNumber = String(chapterIndex).padStart(2, "0");
    const effectiveLayout = resolveEffectiveLayout(
      chapter.layout,
      primaryMedia,
      secondaryMedia,
      chapterStatement
    );

    publishedChapters.push({
      id: chapter.id,
      slug: chapter.slug.trim(),
      title: chapter.title.trim(),
      shortTitle: chapter.shortTitle.trim() || chapter.title.trim(),
      navigationLabel:
        chapter.navigationLabel?.trim() || chapter.shortTitle.trim() || chapter.title.trim(),
      eyebrow: chapter.eyebrow?.trim() || undefined,
      periodLabel: chapter.periodLabel?.trim() || undefined,
      order: chapter.order,
      chapterIndex,
      formattedNumber,
      summary: chapter.summary.trim(),
      contentBlocks: sanitizedBlocks,
      media: primaryMedia,
      secondaryMedia,
      imagePairRatio: chapter.imagePairRatio ?? "60:40",
      layout: effectiveLayout,
      theme: chapter.theme,
      statement: chapterStatement,
      relatedProjects,
    });
  }

  const darkStatement =
    publishedChapters.length > 0 ? sanitizeStatement(options.darkStatement) : null;
  const darkStatementAfterIndex =
    options.darkStatementAfterIndex ?? Math.max(1, Math.ceil(publishedChapters.length / 2));

  const showNavigation =
    config.navigation.enabled && publishedChapters.length >= config.navigation.minimumChapters;
  const showProgress = showNavigation && config.navigation.showProgress;

  const readingTime = getBiographyReadingTime(publishedChapters, {
    darkStatement,
    enabled: config.readingTime.enabled,
    wordsPerMinute: config.readingTime.wordsPerMinute,
    minimumWords: config.readingTime.minimumWords,
  });

  return {
    enabled: true,
    heading: config.heading,
    chapters: publishedChapters,
    darkStatement,
    darkStatementAfterIndex,
    readingTime,
    showNavigation,
    showProgress,
    showNumbers: config.navigation.showNumbers,
    stickyNavigation: config.navigation.sticky,
    conclusion: publishedChapters.length > 0 ? config.conclusion : null,
  };
}

/** Convenience helper returning only the sanitized published chapters array. */
export function getPublishedChapters(
  rawChapters: readonly BiographyChapter[],
  options: BuildBiographyOptions = {}
): readonly PublishedBiographyChapter[] {
  return buildPublishedBiography(rawChapters, options).chapters;
}
