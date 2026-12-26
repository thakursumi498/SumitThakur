"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { homepageHeroConfig } from "@/config/homepage";
import { useHeroAnimation, type UseHeroAnimationResult } from "@/hooks/useHeroAnimation";
import { useHeroVisibility } from "@/hooks/useHeroVisibility";
import { cn } from "@/lib/utils";

export interface HeroMotionContextValue extends UseHeroAnimationResult {
  /** True when the hero section is visible in viewport AND browser tab is active */
  isHeroVisible: boolean;
  /** True when user has manually paused decorative hero motion (WCAG 2.1 SC 2.2.2) */
  isUserPaused: boolean;
  /** Unified decorative motion pause state (user pause | offscreen | transition | reduced motion) */
  isDecorativeMotionPaused: boolean;
  toggleUserPaused: () => void;
}

const HeroEntranceContext = createContext<HeroMotionContextValue>({
  isEntranceComplete: false,
  isReducedMotion: false,
  isSimplified: false,
  isHeroVisible: true,
  isUserPaused: false,
  isDecorativeMotionPaused: false,
  toggleUserPaused: () => {},
});

export function useHeroEntranceState(): HeroMotionContextValue {
  return useContext(HeroEntranceContext);
}

export interface HeroEntranceProps {
  children: ReactNode;
  className?: string;
}

/**
 * Unified client choreography & motion-coordination shell wrapping the fullscreen `<section>`
 * of the homepage hero (Prompts 11–13).
 *
 * Coordinates ONE authoritative motion pause & visibility state across:
 * - Hero entrance timeline & preloader/transition handoff
 * - Foreground oversized name marquee (`HeroNameMarquee`)
 * - Orthographic 3D wireframe globe (`HeroLocation` / `AnimatedGlobe`)
 * - Optional verified availability pulse (`HeroAvailability`)
 */
export function HeroEntrance({ children, className }: HeroEntranceProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [isUserPaused, setIsUserPaused] = useState(false);

  const entranceState = useHeroAnimation(heroRef, {
    enableScrollParallax: homepageHeroConfig.animation.enableScrollParallax,
    parallaxIntensity: homepageHeroConfig.animation.portraitParallaxIntensity,
  });

  const { isActive: isHeroVisible } = useHeroVisibility(heroRef, "120px 0px");
  const { isTransitioning } = usePageTransition();

  const toggleUserPaused = useCallback(() => {
    setIsUserPaused((prev) => !prev);
  }, []);

  const isDecorativeMotionPaused =
    isUserPaused ||
    !isHeroVisible ||
    isTransitioning ||
    entranceState.isReducedMotion ||
    !entranceState.isEntranceComplete;

  const value = useMemo<HeroMotionContextValue>(
    () => ({
      ...entranceState,
      isHeroVisible,
      isUserPaused,
      isDecorativeMotionPaused,
      toggleUserPaused,
    }),
    [entranceState, isHeroVisible, isUserPaused, isDecorativeMotionPaused, toggleUserPaused]
  );

  return (
    <HeroEntranceContext.Provider value={value}>
      <section
        ref={heroRef}
        aria-label="Hero"
        data-homepage-hero=""
        data-hero-ready={entranceState.isEntranceComplete ? "true" : "false"}
        data-hero-motion-paused={isUserPaused ? "true" : "false"}
        className={cn("hero-section", className)}
      >
        {children}
      </section>
    </HeroEntranceContext.Provider>
  );
}
