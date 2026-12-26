export type SurfaceTone = "dark" | "deep-dark" | "light" | "off-white" | "neutral";

export type PageTransitionPhase = "idle" | "exiting" | "covered" | "entering";

export interface SmoothScrollController {
  isEnabled: boolean;
  isReducedMotion: boolean;
  scrollTo: (target: string | number | HTMLElement, options?: { immediate?: boolean }) => void;
  stop: () => void;
  start: () => void;
}

export interface PageTransitionState {
  phase: PageTransitionPhase;
  currentPath: string;
  targetPath: string | null;
}

export interface AnimationBoundaryProps {
  disabled?: boolean;
  className?: string;
}
