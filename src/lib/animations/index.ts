export * from "./types";
export { GSAP_EASINGS, CSS_EASINGS, type GsapEasingName, type CssEasingName } from "./easings";
export { ANIMATION_CONFIG, MOTION_TOKENS } from "./config";
export {
  SCROLL_REVEAL_PRESETS,
  getRevealPreset,
  resolveScrollRevealPreset,
  getParallaxRangePercent,
  type RevealPresetVars,
  type ScrollRevealPresetSpec,
} from "./presets";
export {
  ensureGsapRegistered,
  refreshScrollTrigger,
  addTrackedTickerCallback,
  getGsapDiagnosticsSnapshot,
  gsap,
  ScrollTrigger,
  SplitText,
  useGSAP,
} from "./gsap";
export {
  waitForFontsReady,
  bindGlobalAnimationLifecycle,
  pruneDisconnectedScrollTriggers,
} from "./lifecycle";
export {
  registerGlobalLenis,
  getGlobalLenis,
  getActiveLenisCount,
  computeVelocityMetrics,
  resetVelocityMetrics,
  updateScrollSnapshot,
  getScrollSnapshot,
  getScrollPosition,
  getScrollProgress,
  subscribeScrollSnapshot,
  subscribeScrollSelector,
  cancelActiveProgrammaticScroll,
  getResponsiveHeaderOffset,
  scrollToTop,
  scrollToBottom,
  scrollToElement,
  scrollToPosition,
  scrollToAnchor,
  lockScroll,
  unlockScroll,
  releaseTransientScrollLocks,
  clearAllScrollLocks,
  getActiveScrollLocks,
  isScrollLocked,
  getLockedScrollPosition,
  subscribeScrollLock,
  pauseSmoothScroll,
  resumeSmoothScroll,
  resolveDirection,
  saveRouteScrollPosition,
  getSavedRouteScrollPosition,
  beginRouteTransitionScroll,
  resolveDestinationScroll,
  completeRouteTransitionScroll,
  syncScrollMotionProfile,
} from "./scroll";
export { createSplitTextReveal, type SplitTextRevealOptions } from "./text";
export {
  buildCurvedOverlayPath,
  clearPreloaderSessionPlayback,
  formatPreloaderModeLabel,
  getPreloaderRuntimeSnapshot,
  hasPreloaderPlayedInSession,
  isSessionStorageAvailable,
  isTerminalPreloaderState,
  markPreloaderPlayedInSession,
  registerPreloaderCompleteCallback,
  subscribePreloaderRuntimeSnapshot,
  updatePreloaderRuntimeSnapshot,
  type CurvedOverlayEdge,
} from "./preloader";
export { clampPreviewToViewport, getPointerSnapshot, subscribePointerSnapshot } from "./pointer";
export { attachMagneticEffect, type MagneticAttachOptions } from "./magnetic";
export {
  IMAGE_HOVER_PRESETS,
  resolveHoverFillOffsets,
  resolvePointerEdge,
  type ImageHoverPresetSpec,
} from "./hover";
export {
  buildNavigationSideCurvePath,
  isRouteHrefActive,
  isSameRouteDestination,
  normalizeRoutePath,
  resolveActiveRouteId,
  resolveRouteNavigationAppearance,
  resolveRouteTransitionTitle,
} from "./navigation";
export {
  createNavigationCloseTimeline,
  createNavigationOpenTimeline,
  type NavigationTimelineOptions,
  type NavigationTimelineTargets,
} from "./navigationTimeline";
export { HERO_LAYER_TOKENS, HERO_MOTION_CONFIG } from "./hero";
export {
  buildAllMeridianPaths,
  buildLatitudePaths,
  buildMeridianPaths,
  GLOBE_CENTER,
  GLOBE_LATITUDE_DEGREES,
  GLOBE_MERIDIAN_COUNT,
  GLOBE_RADIUS,
  GLOBE_VIEW_PITCH_DEG,
  GLOBE_VIEWBOX_SIZE,
  type ProjectedPathPair,
} from "./globe";
export {
  computeDampedFactor,
  computeMarqueeCloneCount,
  computeTargetVelocityMultiplier,
  preserveRelativeMarqueeOffset,
  wrapMarqueeOffset,
  type MarqueeMeasurementSnapshot,
  type MarqueeVelocityOptions,
} from "./marquee";
export {
  createHeroEntranceTimeline,
  createHeroScrollParallax,
  prepareHeroInitialState,
  settleHeroImmediately,
  type HeroEntranceOptions,
  type HeroEntranceTargets,
  type HeroScrollParallaxOptions,
  type HeroScrollParallaxTargets,
} from "./heroTimeline";
export {
  attachCurvedCircleFill,
  createButtonScrollParallax,
  createIntroductionReveal,
  type ButtonParallaxOptions,
  type CurvedCircleFillOptions,
  type IntroductionRevealOptions,
  type IntroductionRevealTargets,
} from "./introduction";
export {
  animatePreviewReelIndex,
  animatePreviewVisibility,
  createPreviewFollowController,
  type PreviewFollowController,
  type PreviewFollowOptions,
} from "./projectPreview";
export {
  createSelectedWorkReveal,
  type SelectedWorkRevealOptions,
  type SelectedWorkRevealTargets,
} from "./projectList";
export {
  createWorkEntranceTimeline,
  type WorkEntranceOptions,
  type WorkEntranceTargets,
} from "./work";
export {
  createCaseStudyEntranceTimeline,
  type CaseStudyEntranceOptions,
  type CaseStudyEntranceTargets,
} from "./caseStudy";
export { createMediaReveal, type MediaRevealMode, type MediaRevealOptions } from "./mediaReveal";
export { createMediaParallax, type MediaParallaxOptions } from "./mediaParallax";
export { computeParallaxBounds, type ParallaxBounds } from "./parallaxBounds";
export {
  animateGalleryTrack,
  isGalleryTrackAnimating,
  killGalleryTrack,
  type TrackAnimationOptions,
} from "./gallery";
export { animateLightboxIn, animateLightboxOut } from "./lightbox";
export {
  createAboutHeroEntrance,
  createAboutGlobeScrollParallax,
  type AboutHeroEntranceOptions,
  type AboutHeroEntranceTargets,
  type AboutGlobeScrollOptions,
} from "./aboutHero";
export {
  createAboutIntroReveal,
  createAboutPortraitParallax,
  type AboutIntroRevealOptions,
  type AboutIntroRevealTargets,
  type AboutPortraitParallaxOptions,
} from "./aboutPortrait";
export {
  createSignatureAnimation,
  type SignatureAnimationOptions,
  type SignatureRevealMode,
} from "./personalSignature";
export {
  createBiographyChapterReveal,
  createBiographyProgressTracker,
  type BiographyChapterRevealOptions,
  type BiographyChapterRevealTargets,
} from "./biography";
export { createEditorialImageParallax, type EditorialImageParallaxOptions } from "./editorialMedia";
export {
  createPersonalStatementEmphasis,
  type PersonalStatementEmphasisOptions,
} from "./personalStatement";
