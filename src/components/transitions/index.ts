import type { PageTransitionPhase } from "@/types";

/**
 * Architectural contracts for route transitions and the initial multilingual preloader.
 * Concrete SVG curve geometry and timing choreography will be built in dedicated prompts.
 */
export { TransitionLink, type TransitionLinkProps } from "./TransitionLink";

export interface SvgPageTransitionContract {
  phase: PageTransitionPhase;
  routeLabel: string;
}

export interface MultilingualPreloaderContract {
  greetings: readonly string[];
  oncePerSession?: boolean;
}

export const PLANNED_TRANSITION_MODULES = [
  "SvgPageTransition",
  "MultilingualPreloader",
  "TransitionLink",
] as const;
