/**
 * Centralized cinematic project media configuration (Prompt 18 Section 54).
 * Every duration, offset, distance, and flag used by the hero, cover, device, parallax, gallery,
 * lightbox, and video systems lives here — no scattered magic numbers inside components.
 */
export const projectMediaConfig = {
  projectHero: {
    titleRevealDuration: 1.05,
    titleLineStagger: 0.08,
    subtitleDuration: 0.6,
    metadataRevealDuration: 0.7,
    metadataStagger: 0.08,
    externalActionDuration: 0.6,
    ease: "power4.out",
  },
  projectCover: {
    defaultAspectRatio: "16:9",
    revealDuration: 1.15,
    initialScale: 1.06,
    revealEase: "power3.out",
    /** Safety net: CSS fail-open delay (ms) so media is never permanently hidden if JS fails */
    failOpenMs: 2600,
  },
  mediaReveal: {
    clipInsetTopPercent: 10,
    duration: 1.05,
    initialScale: 1.05,
    ease: "power3.inOut",
    start: "top 88%",
  },
  deviceMockup: {
    frameColour: "charcoal",
    entranceDuration: 0.95,
    laptopEntranceOffset: 48,
    phoneEntranceOffset: 64,
    phoneStagger: 0.12,
    shadowIntensity: 0.18,
  },
  parallax: {
    desktopDistance: 64,
    mobileDistance: 18,
    scrub: 0.9,
    /** Never let the parallax layer exceed this fraction of container height (each side) */
    maximumOverscanRatio: 0.12,
    /** Below this many px of safe overscan, parallax is disabled for that media */
    minimumSafeOverscanPx: 6,
    mobileBreakpointPx: 768,
  },
  gallery: {
    transitionDuration: 0.62,
    transitionEase: "power3.inOut",
    transitionStyle: "slide",
    enableThumbnails: true,
    enableLightbox: true,
    loop: false,
    adjacentEagerRange: 1,
  },
  lightbox: {
    enterDuration: 0.42,
    exitDuration: 0.32,
    enterScale: 0.96,
    exitScale: 0.97,
    backdropColour: "#101113",
    scrollLockToken: "project-lightbox",
    cursorLabel: "Expand",
  },
  video: {
    preload: "metadata",
    autoplayDecorative: false,
    pauseWhenHidden: true,
    visibilityThreshold: 0.35,
  },
} as const;

export type ProjectMediaConfig = typeof projectMediaConfig;
