"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePreloaderContext } from "@/components/animations/preloader";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import {
  createCaseStudyEntranceTimeline,
  ensureGsapRegistered,
  gsap,
  refreshScrollTrigger,
  waitForFontsReady,
} from "@/lib/animations";
import { animateCaseStudyStory } from "@/lib/animations/caseStudyStorytelling";
import type { ProjectNavigationTheme } from "@/types";
import { cn } from "@/lib/utils";

export interface ProjectCaseStudyControllerProps {
  projectId: string;
  projectSlug: string;
  projectTitle?: string;
  navigationTheme: ProjectNavigationTheme;
  contrastMode: "dark-on-light" | "light-on-dark";
  themeStyle: CSSProperties;
  /** Disable global navigation theme override (e.g. inside dev playground cards) */
  syncGlobalNavigation?: boolean;
  /** Disable GSAP entrance motion cleanly (e.g. reduced-motion playground toggle) */
  disableMotion?: boolean;
  /** Increment to cleanly replay the entrance timeline (dev playground control) */
  replayKey?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Lightweight Client lifecycle boundary wrapping server-rendered case study sections
 * (Prompt 17 Sections 30, 32, 33, 36, 43, 49).
 *
 * Coordinates:
 * - Contextual global header ink override (`navigationTheme: "light" | "dark"`) with automatic reset.
 * - Custom cursor state reset on dynamic `/work/[slug]` transitions.
 * - Coordinated GSAP `SplitText` entrance timeline gated on preloader & route transition readiness.
 * - Scoped GSAP & SplitText cleanup on project slug change or unmount (zero leaked animations).
 * - Immediate full-visibility static rendering under `prefers-reduced-motion`.
 */
export function ProjectCaseStudyController({
  projectId,
  projectSlug,
  projectTitle,
  navigationTheme,
  contrastMode,
  themeStyle,
  syncGlobalNavigation = true,
  disableMotion = false,
  replayKey = 0,
  className,
  children,
}: ProjectCaseStudyControllerProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase: routeTransitionPhase } = usePageTransition();
  const { setAppearanceOverride } = useNavigationContext();
  const { resetCursor } = useCursorContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const isReadyForEntrance = !isPreloaderActive && routeTransitionPhase === "idle";

  // Sync contextual global header color with the active project's theme
  useEffect(() => {
    if (!syncGlobalNavigation) {
      return;
    }
    setAppearanceOverride(navigationTheme);
    return () => {
      setAppearanceOverride(null);
    };
  }, [syncGlobalNavigation, navigationTheme, setAppearanceOverride]);

  // Reset cursor and refresh scroll triggers whenever navigating between dynamic project slugs
  useEffect(() => {
    resetCursor();
    const raf = window.requestAnimationFrame(() => {
      refreshScrollTrigger();
    });
    return () => {
      window.cancelAnimationFrame(raf);
    };
  }, [projectId, projectSlug, resetCursor]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || effectiveReduced || !isReadyForEntrance) return;

    return animateCaseStudyStory(root, isSimplified);
  }, [projectId, effectiveReduced, isReadyForEntrance, isSimplified, replayKey]);

  // Coordinated GSAP entrance choreography scoped strictly to the current project container
  useEffect(() => {
    const root = rootRef.current;
    if (!root || effectiveReduced || !isReadyForEntrance) {
      return;
    }

    const titleEl = root.querySelector<HTMLElement>("[data-cs-title]");
    if (!titleEl) {
      return;
    }

    const eyebrowEl = root.querySelector<HTMLElement>("[data-cs-eyebrow]");
    const subtitleEl = root.querySelector<HTMLElement>("[data-cs-subtitle]");
    const metadataItems = Array.from(root.querySelectorAll<HTMLElement>("[data-cs-metadata-item]"));
    const externalCtaEl = root.querySelector<HTMLElement>("[data-cs-external-cta]");

    let cancelled = false;
    let cleanupEntrance: (() => void) | null = null;

    void waitForFontsReady().then(() => {
      if (cancelled || !titleEl.isConnected) return;
      try {
        cleanupEntrance = createCaseStudyEntranceTimeline(
          {
            title: titleEl,
            eyebrow: eyebrowEl,
            subtitle: subtitleEl,
            metadataItems,
            externalCta: externalCtaEl,
          },
          { simplified: isSimplified }
        );
      } catch {
        // Fail-open guarantee: essential case study content remains 100% readable
      }
    });

    return () => {
      cancelled = true;
      cleanupEntrance?.();
      cleanupEntrance = null;
    };
  }, [projectId, effectiveReduced, isSimplified, isReadyForEntrance, replayKey]);

  return (
    <article
      ref={rootRef}
      data-case-study={projectSlug}
      data-project-id={projectId}
      data-project-theme={navigationTheme}
      data-project-contrast={contrastMode}
      data-surface={contrastMode === "light-on-dark" ? "dark" : "light"}
      style={themeStyle}
      className={cn("cs-page", className)}
    >
      {syncGlobalNavigation ? (
        <ScrollProgress
          targetRef={rootRef}
          position="fixed-top"
          label={`Reading progress for ${projectTitle ?? projectSlug}`}
          disabled={disableMotion}
        />
      ) : null}
      {children}
    </article>
  );
}

/** Restrained device-cover entrance: vertical translation only (never delays LCP via opacity) */
export function CoverDeviceEntrance({
  children,
  disabled,
  replayKey,
}: {
  children: ReactNode;
  disabled: boolean;
  replayKey: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { motionProfile, isReducedMotion } = useAnimationContext();
  const { isActive: isPreloaderActive } = usePreloaderContext();
  const { phase } = usePageTransition();
  const reduced = disabled || isReducedMotion || motionProfile === "reduced";
  const ready = !isPreloaderActive && phase === "idle";

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !ready) return;
    ensureGsapRegistered();
    const tween = gsap.fromTo(
      el,
      { y: motionProfile === "simplified" ? 20 : 44 },
      { y: 0, duration: 1, ease: "power3.out", clearProps: "transform" }
    );
    return () => {
      tween.kill();
      gsap.set(el, { clearProps: "transform" });
    };
  }, [reduced, ready, motionProfile, replayKey]);

  return <div ref={ref}>{children}</div>;
}
