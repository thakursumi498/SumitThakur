import type {
  CaseStudySectionBase,
  DeviceFrameColour,
  MediaBehaviorOptions,
  MediaPresentationFields,
  ProjectImageAsset,
  ProjectMediaAspectRatio,
  ProjectVideoAsset,
} from "./case-study";

/**
 * Cinematic project media section models (Prompt 18 Sections 42–43).
 * Every variant extends the shared discriminated union in `case-study.ts`; image-specific and
 * video-specific properties stay on their own variants.
 */

export interface MediaSectionBase
  extends CaseStudySectionBase, MediaBehaviorOptions, MediaPresentationFields {}

export interface LaptopCaseStudySection extends MediaSectionBase {
  type: "laptop";
  screenshot: ProjectImageAsset;
  frameColour?: DeviceFrameColour;
  /** Subtle front-facing perspective variant (only when visually justified) */
  perspective?: boolean;
}

export interface BrowserCaseStudySection extends MediaSectionBase {
  type: "browser";
  screenshot: ProjectImageAsset;
  /** Verified domain label; omitted when no real deployment exists */
  domainLabel?: string;
  showToolbar?: boolean;
}

export type PhoneComposition = "single" | "pair" | "trio" | "asymmetric";

export interface PhoneCaseStudySection extends MediaSectionBase {
  type: "phone";
  /** Genuine mobile screenshots only — never desktop captures */
  screens: readonly ProjectImageAsset[];
  composition?: PhoneComposition;
  frameColour?: DeviceFrameColour;
}

export interface TabletCaseStudySection extends MediaSectionBase {
  type: "tablet";
  screenshot: ProjectImageAsset;
  orientation?: "portrait" | "landscape";
  frameColour?: DeviceFrameColour;
}

export type MultiDeviceComposition =
  "laptop-phone" | "browser-phone" | "tablet-phone" | "laptop-tablet-phone" | "dual-desktop";

export interface MultiDeviceCaseStudySection extends MediaSectionBase {
  type: "multi-device";
  composition: MultiDeviceComposition;
  /** Primary large device screenshot (laptop / browser / first desktop) */
  primary: ProjectImageAsset;
  /** Secondary desktop capture for `dual-desktop` */
  secondary?: ProjectImageAsset;
  tablet?: ProjectImageAsset;
  phone?: ProjectImageAsset;
  frameColour?: DeviceFrameColour;
}

export type GalleryTransition = "slide";

export interface GalleryCaseStudySection extends MediaSectionBase {
  type: "gallery";
  images: readonly ProjectImageAsset[];
  showThumbnails?: boolean;
  showCounter?: boolean;
  loop?: boolean;
  aspectRatio?: ProjectMediaAspectRatio;
}

export interface FullWidthMediaCaseStudySection extends MediaSectionBase {
  type: "full-width-media";
  image?: ProjectImageAsset;
  video?: ProjectVideoAsset;
  layout?: "full-bleed" | "contained";
  aspectRatio?: ProjectMediaAspectRatio;
}

export interface FeatureMediaCaseStudySection extends MediaSectionBase {
  type: "feature-media";
  image: ProjectImageAsset;
  /** Verified feature title — never inferred from the project name */
  title?: string;
  summary?: string;
  placement?: "left" | "right";
}

export type AsymmetricMediaLayout = "large-left" | "large-right" | "offset-pair" | "trio";

export interface AsymmetricMediaCaseStudySection extends MediaSectionBase {
  type: "asymmetric-media";
  layout: AsymmetricMediaLayout;
  images: readonly ProjectImageAsset[];
}

export type ProjectMediaSection =
  | LaptopCaseStudySection
  | BrowserCaseStudySection
  | PhoneCaseStudySection
  | TabletCaseStudySection
  | MultiDeviceCaseStudySection
  | GalleryCaseStudySection
  | FullWidthMediaCaseStudySection
  | FeatureMediaCaseStudySection
  | AsymmetricMediaCaseStudySection;
