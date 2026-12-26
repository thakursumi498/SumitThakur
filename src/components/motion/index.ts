export { HorizontalShowcase, type HorizontalShowcaseProps } from "./HorizontalShowcase";
export { ParallaxMedia, type ParallaxMediaProps } from "./ParallaxMedia";
export { RevealHeading, type RevealHeadingProps } from "./RevealHeading";
export { ScrollProgress, type ReadingScrollProgressProps } from "./ScrollProgress";
export { StickySection, type StickySectionProps } from "./StickySection";

// Cleanly re-export existing non-duplicate motion primitives from `@/components/animations`
export {
  Marquee as ScrollMarquee,
  Reveal as ScrollReveal,
  SectionTransition,
  type MarqueeProps as ScrollMarqueeProps,
  type RevealProps as ScrollRevealProps,
  type SectionTransitionProps,
} from "@/components/animations";
