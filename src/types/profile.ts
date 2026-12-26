import type {
  AvailabilityState,
  ContentStatus,
  DraftableField,
  EducationSummary,
  LocationConfig,
  SocialProfile,
} from "./site";

export type PortraitAspectRatio = "4:5" | "3:4" | "5:6";
export type PortraitTreatment = "natural" | "desaturated" | "monochrome";

export interface PortraitAsset {
  /** Verified path inside /public/images/about/ (or approved static asset) */
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectRatio: PortraitAspectRatio;
  objectPosition: string;
  mobileObjectPosition?: string;
  treatment?: PortraitTreatment;
  /** Only render caption fields that are explicitly verified */
  caption?: string;
  credit?: string;
  location?: string;
  year?: string;
  /** Must be explicitly true before public /about renders the photograph */
  approvedForPublication: boolean;
  /** Optional tiny base64 WebP blur placeholder for Next.js `<Image placeholder="blur" />` */
  blurDataURL?: string;
  /** Marks temporary demo imagery (never exported into Schema.org Person.image) */
  isDemo?: boolean;
  /** Set true only when this portrait is the actual above-the-fold LCP image */
  isLcpCandidate?: boolean;
}

export type SignatureAssetType = "stroke-svg" | "filled-svg" | "raster";

export interface SignatureAsset {
  /** Standalone sanitized asset path (e.g. /branding/signature.svg) or inline SVG path spec */
  src?: string;
  alt: string;
  width: number;
  height: number;
  assetType: SignatureAssetType;
  /** Stroke-based SVG paths for authentic stroke-dashoffset drawing (stroke-svg only) */
  viewBox?: string;
  strokePaths?: readonly string[];
  strokeWidth?: number;
  approvedForPublication: boolean;
}

export interface SignatureConfig {
  enabled: boolean;
  asset: SignatureAsset | null;
  fallbackMode: "wordmark" | "omit";
  wordmarkText: string;
  wordmarkColor?: string;
  animationEnabled: boolean;
}

export interface ProfileAvailability {
  state: AvailabilityState;
  label: string | null;
  status: ContentStatus;
  visible: boolean;
}

export interface ProfileResumeConfig {
  /** In-app route path (/resume) */
  routeHref: string;
  /** Verified downloadable PDF inside /public/documents/ (null until provided) */
  pdfPath: string | null;
  /** Approved external resume URL (null until provided) */
  externalUrl: string | null;
  lastUpdated: string | null;
  status: ContentStatus;
  /** True only when an owner-approved resume destination is ready for public CTA */
  approvedForPublicAction: boolean;
}

export interface IdentityDetailItem {
  id: string;
  label: string;
  value: string;
  status: ContentStatus;
}

export interface PersonalProfile {
  fullName: string;
  displayName: string;
  firstName: string;
  lastName: string;
  preferredName?: string;
  pronunciation?: string;
  brandSignature: string;
  professionalTitle: string;
  professionalPositioning: readonly string[];
  shortIntroduction: DraftableField<string>;
  longBiography: DraftableField<readonly string[]>;
  personalStatement?: DraftableField<string | null>;
  currentFocus?: DraftableField<string | null>;
  languages?: DraftableField<readonly string[]>;
  location: LocationConfig;
  education: EducationSummary;
  portrait: PortraitAsset | null;
  signature: SignatureConfig;
  availability: ProfileAvailability;
  resume: ProfileResumeConfig;
  socialLinks: readonly SocialProfile[];
  professionalInterests: DraftableField<readonly string[]>;
  personalInterests: DraftableField<readonly string[]>;
  publicContactInformation: {
    email: DraftableField<string | null>;
    phone: DraftableField<string | null>;
  };
}

export interface AboutActionConfig {
  label: string;
  href: string;
  ariaLabel?: string;
  transitionTitle?: string;
  download?: boolean;
  external?: boolean;
}

export interface AboutGlobeConfig {
  enabled: boolean;
  desktopSize: number;
  tabletSize: number;
  mobileSize: number;
  desktopGlobeSize: number;
  tabletGlobeSize: number;
  mobileGlobeSize: number;
  background: string;
  foreground: string;
  rotationDuration: number;
  rotationDirection: "clockwise" | "counter-clockwise";
  axialTilt: number;
  scrollParallaxPx: number;
}

export interface AboutAnimationConfig {
  eyebrowDuration: number;
  headlineDuration: number;
  headlineStagger: number;
  dividerDuration: number;
  globeDuration: number;
  introRevealDuration: number;
  introLineStagger: number;
  introBodyDuration: number;
  introBodyOffsetPx: number;
  portraitRevealDuration: number;
  portraitInitialScale: number;
  portraitParallaxDesktopPx: number;
  portraitParallaxTabletPx: number;
  portraitParallaxMobilePx: number;
  portraitParallaxScrub: number;
  portraitPointerMaxPx: number;
  signatureDuration: number;
  revealStart: string;
}

export interface AboutPageConfig {
  headline: {
    text: string;
    eyebrow: string | null;
    maxWidth: string;
    contentStatus: ContentStatus;
  };
  introduction: {
    eyebrow: string;
    lead: string;
    paragraphs: readonly string[];
    contentStatus: ContentStatus;
  };
  globe: AboutGlobeConfig;
  actions: {
    /** Secondary action displayed beneath the personal introduction when resume is not yet approved */
    fallbackAction: AboutActionConfig;
    /** Resume action configuration — activated automatically once verified */
    resumeLabelView: string;
    resumeLabelDownload: string;
  };
  closing: {
    eyebrow: string;
    note: string;
    actionLabel: string;
    actionHref: string;
    actionTransitionTitle: string;
  };
  seo: {
    title: string;
    description: string;
    canonicalPath: string;
    contentStatus: ContentStatus;
  };
  animation: AboutAnimationConfig;
}
