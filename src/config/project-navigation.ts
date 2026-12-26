import { MOTION_TOKENS } from "@/lib/animations/config";

export const projectNavigationConfig = {
  loop: true,
  showPrevious: true,
  showProjectPosition: true,
  restoreArchiveContext: true,
  prefetchNext: true,
  preview: {
    minDesktopWidth: 1024,
    initialScale: 0.62,
    scrub: 0.8,
    maxParallaxPx: 35,
  },
  titleRevealDuration: 0.9,
} as const;

export const projectTransitionConfig = {
  coverDuration: 0.46,
  uncoverDuration: 0.49,
  titleDuration: 0.32,
  deadlineMs: 3200,
  curveDepth: 24,
  ease: MOTION_TOKENS.easings.pageTransition,
} as const;
