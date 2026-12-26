export type BiographyPublicationState = "draft" | "review" | "approved" | "published";

export type BiographyLayoutVariant =
  | "text-led"
  | "text-left-image-right"
  | "image-left-text-right"
  | "full-width-image"
  | "statement"
  | "image-pair";

export type BiographyTheme = "light" | "off-white" | "dark";

export type EditorialImageAspectRatio = "4:5" | "3:4" | "4:3" | "3:2" | "16:10";

export type EditorialImageTreatment = "natural" | "desaturated" | "monochrome" | "warm-neutral";

export interface BiographyMedia {
  id: string;
  /** Local approved asset path under /images/about/... (or labeled SVG data URI in dev fixtures only) */
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectRatio: EditorialImageAspectRatio;
  objectPosition?: string;
  treatment?: EditorialImageTreatment;
  caption?: string;
  location?: string;
  year?: string;
  credit?: string;
  approvedForPublication: boolean;
  privacyReviewed?: boolean;
}

export interface BiographyStatement {
  id: string;
  text: string;
  eyebrow?: string;
  supportingNote?: string;
  attribution?: string;
  theme?: "light" | "dark";
  enableScrollEmphasis?: boolean;
  showWordmark?: boolean;
  approvedForPublication: boolean;
}

export type BiographyContentBlock =
  | {
      type: "paragraph";
      id: string;
      text: string;
    }
  | {
      type: "heading";
      id: string;
      text: string;
    }
  | {
      type: "statement";
      id: string;
      statement: BiographyStatement;
    }
  | {
      type: "quotation";
      id: string;
      text: string;
      attribution?: string;
      approvedForPublication: boolean;
    }
  | {
      type: "image";
      id: string;
      media: BiographyMedia;
      fullWidth?: boolean;
    }
  | {
      type: "imagePair";
      id: string;
      primary: BiographyMedia;
      secondary: BiographyMedia;
      ratio?: "60:40" | "65:35";
      verticalOffset?: boolean;
    }
  | {
      type: "mediaCaption";
      id: string;
      text: string;
      meta?: string;
    }
  | {
      type: "relatedProjectLink";
      id: string;
      projectId: string;
      label?: string;
      note?: string;
    };

export interface BiographyChapter {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  eyebrow?: string;
  order: number;
  summary: string;
  contentBlocks: readonly BiographyContentBlock[];
  /** Primary editorial photograph for split / full-width / pair chapter layouts */
  media?: BiographyMedia | null;
  /** Secondary editorial photograph strictly for image-pair layout */
  secondaryMedia?: BiographyMedia | null;
  imagePairRatio?: "60:40" | "65:35";
  layout: BiographyLayoutVariant;
  theme: BiographyTheme;
  publicationState: BiographyPublicationState;
  published: boolean;
  approvedForPublication: boolean;
  periodLabel?: string;
  statement?: BiographyStatement | null;
  relatedProjectIds?: readonly string[];
  navigationLabel?: string;
  imageCaption?: string;
  imageCredit?: string;
  /** Strictly internal development/verification metadata — stripped before any public payload */
  internalVerificationNote?: string;
}

export interface ResolvedBiographyProject {
  id: string;
  slug: string;
  title: string;
  category: string;
  href: string;
  label?: string;
  note?: string;
}

export interface PublishedBiographyChapter {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  navigationLabel: string;
  eyebrow?: string;
  periodLabel?: string;
  order: number;
  /** Deterministic 1-based position across published chapters */
  chapterIndex: number;
  /** Zero-padded tabular index ("01", "02", ...) */
  formattedNumber: string;
  summary: string;
  contentBlocks: readonly BiographyContentBlock[];
  media: BiographyMedia | null;
  secondaryMedia: BiographyMedia | null;
  imagePairRatio: "60:40" | "65:35";
  /** Effective layout after verifying required approved photography exists */
  layout: BiographyLayoutVariant;
  theme: BiographyTheme;
  statement: BiographyStatement | null;
  relatedProjects: readonly ResolvedBiographyProject[];
}

export interface BiographyReadingTime {
  wordCount: number;
  minutes: number;
  wordsPerMinute: number;
  label: string;
}

export interface BiographyConclusionConfig {
  eyebrow: string;
  heading: string;
  paragraph?: string;
  futureDirection?: string | null;
  actionLabel: string;
  actionHref: string;
  actionAriaLabel: string;
  actionTransitionTitle?: string;
}

export interface BiographyAnimationConfig {
  headingDuration: number;
  headingStagger: number;
  paragraphDuration: number;
  paragraphOffsetPx: number;
  imageRevealDuration: number;
  imageParallaxDesktopPx: number;
  imageParallaxTabletPx: number;
  imageParallaxMobilePx: number;
  imageParallaxScrub: number;
  statementScrub: number;
  indicatorDuration: number;
}

export interface BiographyConfiguration {
  enabled: boolean;
  heading: {
    eyebrow: string;
    title: string;
    supportingParagraph?: string | null;
  };
  navigation: {
    enabled: boolean;
    minimumChapters: number;
    sticky: boolean;
    showProgress: boolean;
    showNumbers: boolean;
  };
  layout: {
    maxWidthPx: number;
    textMeasure: string;
  };
  readingTime: {
    enabled: boolean;
    wordsPerMinute: number;
    minimumWords: number;
  };
  animation: BiographyAnimationConfig;
  conclusion: BiographyConclusionConfig;
}

export interface PublishedBiographyData {
  enabled: boolean;
  heading: BiographyConfiguration["heading"];
  chapters: readonly PublishedBiographyChapter[];
  /** Optional approved dark charcoal editorial statement band woven between chapters */
  darkStatement: BiographyStatement | null;
  /** Index after which darkStatement renders (default: midpoint of published chapters) */
  darkStatementAfterIndex: number;
  readingTime: BiographyReadingTime | null;
  showNavigation: boolean;
  showProgress: boolean;
  showNumbers: boolean;
  stickyNavigation: boolean;
  conclusion: BiographyConclusionConfig | null;
}

export interface BiographyValidationIssue {
  severity: "error" | "warning";
  chapterId?: string;
  field: string;
  message: string;
}

export interface BiographyValidationResult {
  valid: boolean;
  errors: readonly BiographyValidationIssue[];
  warnings: readonly BiographyValidationIssue[];
}
