import type { BiographyConfiguration } from "@/types/biography";

/**
 * Centralized Biography & Editorial Storytelling Configuration (Prompt 22 Section 64).
 *
 * Controls layout boundaries, sticky navigation thresholds, optional reading time,
 * GSAP reveal/parallax tokens, and editorial conclusion routing. Personal narrative
 * records live separately in the server-only registry `src/data/biography.ts`.
 */
export const biographyConfig: BiographyConfiguration = {
  enabled: true,
  heading: {
    eyebrow: "MY STORY",
    title: "The person behind the work.",
    supportingParagraph: null,
  },
  navigation: {
    enabled: true,
    minimumChapters: 3,
    sticky: true,
    showProgress: true,
    showNumbers: true,
  },
  layout: {
    maxWidthPx: 1440,
    textMeasure: "65ch",
  },
  readingTime: {
    enabled: true,
    wordsPerMinute: 225,
    minimumWords: 220,
  },
  animation: {
    headingDuration: 0.92,
    headingStagger: 0.09,
    paragraphDuration: 0.65,
    paragraphOffsetPx: 18,
    imageRevealDuration: 1.1,
    imageParallaxDesktopPx: 44,
    imageParallaxTabletPx: 22,
    imageParallaxMobilePx: 0,
    imageParallaxScrub: 0.9,
    statementScrub: 0.8,
    indicatorDuration: 0.32,
  },
  conclusion: {
    eyebrow: "CONTINUE EXPLORING",
    heading: "See the thinking translated into real software.",
    paragraph:
      "Each system in the archive reflects the same balance of software architecture, practical automation, and calm visual detail.",
    futureDirection: null,
    actionLabel: "Explore my work",
    actionHref: "/work",
    actionAriaLabel: "Explore my work — view published projects by Sumit Thakur",
    actionTransitionTitle: "Work",
  },
};
