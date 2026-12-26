import { HomeIntroduction, type HomeIntroductionProps } from "./HomeIntroduction";

export type HeroContentTransitionProps = HomeIntroductionProps;

/**
 * Seamless Neutral Grey Hero -> Pure White Editorial Introduction transition
 * (Prompts 11 & 14). Delegates directly to the finalized `HomeIntroduction` component
 * so backward-compatible imports remain intact without duplicate markup.
 */
export function HeroContentTransition(props: HeroContentTransitionProps) {
  return <HomeIntroduction {...props} />;
}
