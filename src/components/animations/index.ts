export {
  AnimationProvider,
  useAnimationContext,
  type AnimationProviderProps,
} from "./AnimationProvider";
export {
  SmoothScrollProvider,
  useSmoothScroll,
  type SmoothScrollProviderProps,
  type ExtendedSmoothScrollController,
} from "./SmoothScrollProvider";
export { MotionProvider, type MotionProviderProps } from "./MotionProvider";
export { Reveal, type RevealProps } from "./Reveal";
export { FadeIn, type FadeInProps } from "./FadeIn";
export { SlideReveal, type SlideRevealProps } from "./SlideReveal";
export { StaggerReveal, type StaggerRevealProps } from "./StaggerReveal";
export { SplitTextReveal, type SplitTextRevealProps } from "./SplitTextReveal";
export { TextReveal, type TextRevealProps } from "./TextReveal";
export { ImageReveal, type ImageRevealProps } from "./ImageReveal";
export { Parallax, type ParallaxProps } from "./Parallax";
export { Marquee, type MarqueeProps } from "./Marquee";
export { ScrollProgress, type ScrollProgressProps } from "./ScrollProgress";
export { StickyEditorialSection, type StickyEditorialSectionProps } from "./StickyEditorialSection";
export { SectionTransition, type SectionTransitionProps } from "./SectionTransition";
export { FooterReveal, type FooterRevealProps } from "./FooterReveal";
export {
  CurvedOverlay,
  GreetingSequence,
  Preloader,
  PreloaderProvider,
  usePreloaderContext,
  type CurvedOverlayProps,
  type GreetingSequenceProps,
  type PreloaderProps,
  type PreloaderProviderProps,
} from "./preloader";

import type { AnimationBoundaryProps } from "@/types";

export interface MagneticContract extends AnimationBoundaryProps {
  strength?: number;
  innerStrength?: number;
}

export interface CustomCursorContract extends AnimationBoundaryProps {
  label?: string;
  active?: boolean;
}
