/**
 * Centralized Process & Methodology configuration (Prompt 29 Sections 88–89).
 *
 * Layout decision (Section 54):
 * - Default mode is `"sticky-navigation"` (`stickyVisualEnabled: false`): left column stays
 *   compact with native CSS `position: sticky` progress/index while inline stage chapters &
 *   diagrams flow cleanly on the right without ScrollTrigger pinning or duplicate visuals.
 */
export const processConfig = {
  enabled: true,
  sectionAnchor: "process",
  layout: {
    mode: "sticky-navigation" as const,
    stickyDesktopOnly: true,
    stickyVisualEnabled: false,
  },
  navigation: {
    enabled: true,
    showStageNumbers: true,
    supportDeepLinks: true,
    showProgress: true,
  },
  context: {
    enabled: true,
    requireApprovedVariations: true,
    defaultLabel: "General process",
  },
  visuals: {
    enabled: true,
    animateOnce: true,
    continuousMotion: false,
  },
  projectEvidence: {
    enabled: true,
    requireVerifiedRelationship: true,
  },
  contact: {
    route: "/contact",
  },
  introduction: {
    eyebrow: "How I Work",
    headline: "From the first idea\nto the final detail.",
    supportingCopy:
      "Every project begins with understanding the problem. From there, I combine product thinking, technical planning, and thoughtful execution to build digital experiences that are useful, reliable, and intentionally designed.",
    arrowLabel: "Scroll to process workflow",
  },
  experience: {
    eyebrow: "The Process",
    headline: "A better way\nto build.",
    navLabel: "Explore the process",
    iterationSummary:
      "Software work is iterative, not strictly linear: refinement informs design and engineering, and handover sets up future iterations.",
  },
  engineeringMethodology: {
    eyebrow: "Behind the Build",
    headline: "Built with intention.\nRefined through iteration.",
  },
  collaboration: {
    eyebrow: "Collaboration Principles",
    headline: "Clear decisions.\nThoughtful partnership.",
  },
  projectEvidenceCopy: {
    eyebrow: "Verified Evidence",
    headline: "Methodology in\nreal projects.",
  },
} as const;

/**
 * Centralized Process motion tokens (Prompt 29 Section 89).
 */
export const processMotionConfig = {
  introductionHeadingDuration: 1.05,
  introductionHeadingStagger: 0.1,
  introductionDescriptionDuration: 0.7,
  chapterRevealDuration: 0.8,
  chapterRevealDisplacement: 25,
  stageCounterDuration: 0.4,
  stageNavigationHoverDuration: 0.3,
  stageNavigationHoverDisplacement: 6,
  progressScrub: 0.7,
  /** Viewport activation horizon for active chapter detection (42% down from top) */
  activationRatio: 0.42,
  visualRevealDuration: 1.0,
  visualInitialScale: 1.04,
  visualNodeStagger: 0.1,
  connectionDrawDuration: 1.1,
  visualTransitionDuration: 0.55,
  principleRevealDuration: 0.7,
  magneticDisplacement: 16,
  magneticInnerDisplacement: 6,
} as const;
