/**
 * Strongly typed case study models, discriminated section unions, visual theme contracts,
 * media definitions, external link schemas, SEO config, and validation report structures
 * (Prompt 17 Sections 7–14, 37–38).
 */

import type { TechnologyId } from "@/config/technologies";
import type { ArchitectureDiagramModel } from "./project-architecture";
import type { ProjectMetricData, ProjectStorytellingSection } from "./project-storytelling";
import type {
  AsymmetricMediaCaseStudySection,
  BrowserCaseStudySection,
  FeatureMediaCaseStudySection,
  FullWidthMediaCaseStudySection,
  GalleryCaseStudySection,
  LaptopCaseStudySection,
  MultiDeviceCaseStudySection,
  PhoneCaseStudySection,
  TabletCaseStudySection,
} from "./project-media";

export type ProjectStatus = "completed" | "in-progress" | "maintained" | "archived" | "unknown";

export type CaseStudyStatus = "draft" | "partial" | "complete";

export type ProjectNavigationTheme = "light" | "dark";

export type ProjectButtonTheme = "blue" | "charcoal" | "white";

export type ProjectTextContrastMode = "dark-on-light" | "light-on-dark";

export interface ProjectTheme {
  /** Primary case study canvas background color (hex or CSS color token) */
  background: string;
  /** Primary ink color meeting WCAG AA/AAA contrast on `background` */
  foreground: string;
  /** Strategic interactive accent (defaults to Electric Blue #455CE9) */
  accent: string;
  /** Editorial matte backdrop behind hero cover media & floating previews */
  coverBackground: string;
  /** Secondary neutral backdrop behind device showcases and media frames */
  mediaBackground: string;
  /** Contextual global navigation ink theme ("light" = dark ink on light ground, "dark" = white ink on dark ground) */
  navigationTheme: ProjectNavigationTheme;
  /** Visual variant for the primary circular magnetic external link action */
  buttonTheme: ProjectButtonTheme;
  /** Explicit contrast mode driving hairline borders & secondary text tokens */
  textContrastMode: ProjectTextContrastMode;
}

export type ProjectImageObjectFit = "cover" | "contain";

export type ProjectMediaAspectRatio = "16:9" | "16:10" | "4:3" | "3:2" | "21:9" | "1:1" | "4:5";

export interface ProjectImageAsset {
  /** Stable media ID used for gallery/lightbox identity (defaults to `src`) */
  id?: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  background?: string;
  objectFit?: ProjectImageObjectFit;
  objectPosition?: string;
  /** Optional tiny base64 WebP blur placeholder for Next.js `<Image placeholder="blur" />` */
  blurDataURL?: string;
  /** Marks temporary demo/illustrative assets for clean future replacement */
  isDemo?: boolean;
  priority?: boolean;
  /** Explicit loading hint for below-the-fold media (defaults to lazy) */
  loading?: "lazy" | "eager";
  device?: "desktop" | "mobile" | "tablet" | "wide";
}

export interface ProjectVideoAsset {
  id?: string;
  src: string;
  poster?: string;
  /** Intrinsic poster/video dimensions for stable layout */
  width: number;
  height: number;
  caption?: string;
  hasAudio?: boolean;
  autoplay?: boolean;
  controls?: boolean;
  /** `demo` = user-initiated native playback; `decorative` = silent muted loop with visible pause control */
  mode?: "demo" | "decorative";
  preload?: "none" | "metadata";
  /** WebVTT captions URL (required for meaningful spoken content) */
  captionsSrc?: string;
  captionsLang?: string;
  captionsLabel?: string;
  /** Plain-text transcript rendered in an accessible disclosure */
  transcript?: string;
  /** Accessible description of what a silent demonstration shows */
  description?: string;
}

export interface ProjectAssets {
  thumbnail: ProjectImageAsset | null;
  hoverPreview: ProjectImageAsset | null;
  cover: ProjectImageAsset | null;
  coverVideo?: ProjectVideoAsset | null;
  logo?: ProjectImageAsset | null;
  desktopScreenshots: readonly ProjectImageAsset[];
  mobileScreenshots: readonly ProjectImageAsset[];
  gallery: readonly ProjectImageAsset[];
  videos: readonly ProjectVideoAsset[];
  architectureDiagrams: readonly ProjectImageAsset[];
}

export type ProjectExternalLinkType =
  "live" | "demo" | "github" | "documentation" | "app-store" | "play-store" | "other";

export type ProjectLinkVisibility = "public" | "private" | "internal";

export interface ProjectExternalLink {
  label: string;
  url: string;
  type: ProjectExternalLinkType;
  visibility: ProjectLinkVisibility;
}

export interface ProjectLinks {
  live?: ProjectExternalLink;
  demo?: ProjectExternalLink;
  github?: ProjectExternalLink;
  documentation?: ProjectExternalLink;
  appStore?: ProjectExternalLink;
  playStore?: ProjectExternalLink;
  other?: readonly ProjectExternalLink[];
}

export interface MediaBehaviorOptions {
  /** Masked clip-path/scale reveal on entering the viewport (default: true) */
  enableReveal?: boolean;
  /** Overscan-safe scroll-driven parallax (default: false) */
  enableParallax?: boolean;
  /** Opens the accessible fullscreen viewer on activation (default: false) */
  enableLightbox?: boolean;
}

export interface MediaPresentationFields {
  /** Optional verified section background (solid color token or hex) */
  background?: string;
  /** Optional editorial media number shown with the caption (`01`) */
  mediaNumber?: string;
  /** Optional verified descriptive label shown with the caption */
  mediaLabel?: string;
}

export type ProjectCoverVariant =
  "full-bleed" | "contained" | "laptop" | "multi-device" | "video" | "editorial" | "text-led";

export interface ProjectCoverConfig extends MediaBehaviorOptions {
  variant?: ProjectCoverVariant;
  aspectRatio?: ProjectMediaAspectRatio;
  /** Solid cover background (verified brand/neutral color); defaults to `theme.coverBackground` */
  background?: string;
  /** Laptop device frame color for `laptop` / `multi-device` variants */
  frameColour?: DeviceFrameColour;
}

export type DeviceFrameColour = "silver" | "space-grey" | "charcoal" | "light";

export type CaseStudySectionTheme = "inherit" | "light" | "off-white" | "dark";

export interface CaseStudySectionBase {
  id: string;
  eyebrow?: string;
  heading?: string;
  description?: string;
  theme?: CaseStudySectionTheme;
  align?: "start" | "center";
  /** Hide an incomplete or staged section cleanly without removing authored structure */
  hidden?: boolean;
}

export interface OverviewCaseStudySection extends CaseStudySectionBase {
  type: "overview";
  lead: string;
  paragraphs?: readonly string[];
  highlights?: readonly string[];
}

export interface RichTextCaseStudySection extends CaseStudySectionBase {
  type: "rich-text";
  paragraphs: readonly string[];
  callout?: string;
}

export interface ChallengeCaseStudySection extends CaseStudySectionBase {
  type: "challenge";
  statement: string;
  points?: readonly string[];
  paragraphs?: readonly string[];
  painPoints?: readonly string[];
  constraints?: readonly string[];
  image?: ProjectImageAsset;
}

export interface SolutionCaseStudySection extends CaseStudySectionBase {
  type: "solution";
  statement: string;
  points?: readonly string[];
  paragraphs?: readonly string[];
  capabilities?: readonly string[];
  image?: ProjectImageAsset;
  architecture?: ArchitectureDiagramModel;
}

export interface FeatureCaseStudyItem {
  title: string;
  description?: string;
}

export type FeaturesCaseStudySection = CaseStudySectionBase & {
  type: "features";
} & (
    | { items: readonly FeatureCaseStudyItem[]; featureIds?: never }
    | { featureIds: readonly string[]; alternate?: boolean; items?: never }
  );

export interface TechnologyStackGroup {
  category: string;
  items: readonly string[];
}

export interface TechnologyStackCaseStudySection extends CaseStudySectionBase {
  type: "technology-stack";
  /** Omit to show every verified usage by category. */
  technologyIds?: readonly TechnologyId[];
  /** Earlier records can retain their author-supplied groups. */
  groups?: readonly TechnologyStackGroup[];
}

export interface ArchitectureComponentItem {
  name: string;
  responsibility: string;
}

export interface ArchitectureCaseStudySection extends CaseStudySectionBase {
  type: "architecture";
  summary?: string;
  components?: readonly ArchitectureComponentItem[];
  diagram?: ProjectImageAsset;
  architecture?: ArchitectureDiagramModel;
}

export interface SingleImageCaseStudySection
  extends CaseStudySectionBase, MediaBehaviorOptions, MediaPresentationFields {
  type: "single-image";
  image: ProjectImageAsset;
  layout?: "contained" | "wide" | "full-bleed";
  aspectRatio?: ProjectMediaAspectRatio;
}

export type ImageGridLayout = "equal-2" | "60-40" | "large-supporting" | "trio" | "single-column";

export interface ImageGridCaseStudySection
  extends CaseStudySectionBase, MediaBehaviorOptions, MediaPresentationFields {
  type: "image-grid";
  images: readonly ProjectImageAsset[];
  /** Legacy column hint (2 or 3); prefer `layout` */
  columns?: 2 | 3;
  layout?: ImageGridLayout;
}

export interface VideoCaseStudySection
  extends CaseStudySectionBase, MediaBehaviorOptions, MediaPresentationFields {
  type: "video";
  video: ProjectVideoAsset;
  layout?: "contained" | "full-bleed";
}

export interface ProcessStepItem {
  step: string;
  title: string;
  summary: string;
}

export interface ProcessCaseStudySection extends CaseStudySectionBase {
  type: "process";
  steps: readonly ProcessStepItem[];
}

export interface ResultMetricItem {
  label: string;
  value: string;
  note?: string;
}

export interface ResultsCaseStudySection extends CaseStudySectionBase {
  type: "results";
  summary?: string;
  items?: readonly ResultMetricItem[];
  metrics?: readonly ProjectMetricData[];
  outcomes?: readonly { title: string; description: string }[];
}

export interface QuoteCaseStudySection extends CaseStudySectionBase {
  type: "quote";
  quote: string;
  attribution?: string;
  role?: string;
}

export interface LessonLearnedItem {
  title: string;
  insight: string;
}

export interface LessonsLearnedCaseStudySection extends CaseStudySectionBase {
  type: "lessons-learned";
  items: readonly LessonLearnedItem[];
}

/**
 * Exhaustive discriminated union powering the data-driven `ProjectSectionRenderer`.
 * Each project composes only the sections relevant to its verified story.
 */
export type CaseStudySection =
  | ProjectStorytellingSection
  | OverviewCaseStudySection
  | RichTextCaseStudySection
  | ChallengeCaseStudySection
  | SolutionCaseStudySection
  | FeaturesCaseStudySection
  | TechnologyStackCaseStudySection
  | ArchitectureCaseStudySection
  | SingleImageCaseStudySection
  | ImageGridCaseStudySection
  | GalleryCaseStudySection
  | LaptopCaseStudySection
  | BrowserCaseStudySection
  | PhoneCaseStudySection
  | TabletCaseStudySection
  | MultiDeviceCaseStudySection
  | FullWidthMediaCaseStudySection
  | FeatureMediaCaseStudySection
  | AsymmetricMediaCaseStudySection
  | VideoCaseStudySection
  | ProcessCaseStudySection
  | ResultsCaseStudySection
  | QuoteCaseStudySection
  | LessonsLearnedCaseStudySection;

export type CaseStudySectionType = CaseStudySection["type"];

export const SUPPORTED_CASE_STUDY_SECTION_TYPES = [
  "overview",
  "rich-text",
  "challenge",
  "solution",
  "contribution",
  "features",
  "feature-explorer",
  "technology-stack",
  "technology-rationale",
  "architecture",
  "workflow",
  "development-process",
  "engineering-challenges",
  "technical-decision",
  "technical-deep-dive",
  "code-example",
  "single-image",
  "image-grid",
  "gallery",
  "laptop",
  "browser",
  "phone",
  "tablet",
  "multi-device",
  "full-width-media",
  "feature-media",
  "asymmetric-media",
  "video",
  "process",
  "results",
  "quote",
  "lessons-learned",
  "future-improvements",
] as const satisfies readonly CaseStudySectionType[];

export type ProjectSchemaType = "CreativeWork" | "SoftwareApplication" | "WebApplication";

export interface ProjectSeo {
  title?: string;
  description?: string;
  ogImage?: ProjectImageAsset | null;
  keywords?: readonly string[];
  /** Verified Schema.org entity type suited to the actual project */
  schemaType: ProjectSchemaType;
  /** Optional verified ISO date string (YYYY-MM-DD); omitted when unavailable — never fabricated */
  lastModified?: string;
}

export type ProjectValidationSeverity = "error" | "warning" | "info";

export interface ProjectValidationIssue {
  severity: ProjectValidationSeverity;
  code: string;
  projectId: string;
  field: string;
  message: string;
}

export interface ProjectValidationResult {
  projectId: string;
  slug: string;
  valid: boolean;
  errors: readonly ProjectValidationIssue[];
  warnings: readonly ProjectValidationIssue[];
  info: readonly ProjectValidationIssue[];
}

export interface ProjectCollectionValidationReport {
  valid: boolean;
  totalProjects: number;
  publishedProjects: number;
  errors: readonly ProjectValidationIssue[];
  warnings: readonly ProjectValidationIssue[];
  info: readonly ProjectValidationIssue[];
  results: readonly ProjectValidationResult[];
}
