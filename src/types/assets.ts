/**
 * Strongly typed visual asset registry & demo-mode configuration.
 *
 * Centralizes all temporary demo visual assets under `public/images/demo/` while providing
 * deterministic zero-refactor upgrade paths under `public/images/real/`.
 */

export type PortfolioAssetCategory = "profile" | "about" | "project";

export type PortfolioAssetAspectRatio = "4:5" | "1:1" | "3:2" | "4:3" | "16:9" | "9:16";

export type PortfolioAssetId =
  | "hero-portrait"
  | "contact-avatar"
  | "about-portrait"
  | "about-workspace"
  | "about-craft-detail"
  | "staffsphere-thumb"
  | "staffsphere-cover"
  | "staffsphere-desktop-main"
  | "staffsphere-desktop-detail"
  | "staffsphere-mobile"
  | "relay-thumb"
  | "relay-cover"
  | "relay-desktop-main"
  | "relay-desktop-detail"
  | "relay-mobile"
  | "property25-thumb"
  | "property25-cover"
  | "property25-desktop-main"
  | "property25-desktop-detail"
  | "property25-mobile"
  | "ai-voice-thumb"
  | "ai-voice-cover"
  | "ai-voice-desktop-main"
  | "ai-voice-desktop-detail"
  | "ai-voice-mobile"
  | "portmic-thumb"
  | "portmic-cover"
  | "portmic-desktop-main"
  | "portmic-desktop-detail"
  | "portmic-mobile"
  | "oops-thumb"
  | "oops-cover"
  | "oops-desktop-main"
  | "oops-desktop-detail"
  | "oops-mobile";

export interface PortfolioAssetRecord {
  readonly id: PortfolioAssetId;
  readonly category: PortfolioAssetCategory;
  /** Optional canonical project slug when `category === "project"` */
  readonly projectSlug?: string;
  /** Current demo WebP path under `/images/demo/...` */
  readonly src: string;
  /** Approved replacement path under `/images/real/...` */
  readonly realSrc: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
  readonly aspectRatio: PortfolioAssetAspectRatio;
  /** CSS `object-position` focal point (e.g. `"50% 16%"` for portraits, `"50% 50%"` for UI) */
  readonly focalPoint: string;
  /** Optional mobile CSS `object-position` override for narrow portrait/landscape crops */
  readonly mobileFocalPoint?: string;
  /** Tiny base64 WebP blur placeholder for instant Next.js blur-up loading */
  readonly blurDataURL: string;
  readonly isDemo: boolean;
  /** True for fictional illustrative UI mockups awaiting real product captures */
  readonly isConceptVisual: boolean;
  /** Owner approval for the current real source, or for `realSrc` when this record starts as a demo. */
  readonly approvedForPublication: boolean;
  readonly source: string;
  /** Explicit rights / licensing provenance */
  readonly license: string;
  readonly attribution: string | null;
  readonly sizeKb: number;
  /** Recommended minimum replacement pixel spec documented in ASSET-REPLACEMENT.md */
  readonly replacementSpec: string;
}

export interface DemoAssetModeConfig {
  /** Master switch enabling temporary demo imagery when authentic real assets are not yet supplied */
  readonly useDemoAssets: boolean;
  /** Prefer approved matching files placed in `public/images/real/...` */
  readonly preferRealAssets: boolean;
  /** Optional subtle dev-only indicator flag (disabled by default to keep UI clean) */
  readonly showDevDemoIndicators: boolean;
}
