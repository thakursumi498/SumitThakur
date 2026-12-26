"use client";

import { useCallback, useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ProjectPreviewProvider } from "@/components/projects/ProjectPreviewProvider";
import { homepageProjectMotionConfig, homepageSelectedWorkConfig } from "@/config/homepage";
import { useProjectImagePreload } from "@/hooks/useProjectImagePreload";
import { createSelectedWorkReveal } from "@/lib/animations";
import type { ProjectListing } from "@/types";
import { cn } from "@/lib/utils";
import { FeaturedProjectList } from "./FeaturedProjectList";
import { MoreWorkButton } from "./MoreWorkButton";
import { SelectedWorkHeader } from "./SelectedWorkHeader";

export interface SelectedWorkProps {
  /** DOM section ID (defaults to "selected-work" on homepage) */
  id?: string;
  /** Accessible heading level ("h2" on homepage after hero h1; "h3" inside nested playgrounds) */
  headingAs?: "h2" | "h3";
  projects: readonly ProjectListing[];
  totalPublishedCount: number;
  sectionLabel?: string;
  showCategory?: boolean;
  showYear?: boolean;
  showMoreWork?: boolean;
  /** Force gallery layout (e.g. mobile/reduced-motion playground preview) */
  forceGalleryLayout?: boolean;
  /** Disable all scroll/hover/preview motion cleanly */
  disableMotion?: boolean;
  /** Play scroll reveal immediately on mount/replay (used by playground controls) */
  playImmediately?: boolean;
  /** Increment to cleanly replay the staggered reveal timeline */
  replayKey?: number;
  /** Optional broken-image override on first item (dev playground fallback check) */
  firstItemOverrideSrc?: string | null;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Homepage Section 04 — Editorial Selected Work Showcase (Prompt 15).
 *
 * Coordinates:
 * - Centralized featured project selection (`getSelectedWorkProjects`) & total count (`getPublishedProjectCount`).
 * - Single shared portal `ProjectPreviewProvider` (vertical image reel + `quickTo` lag follow + `View` cursor).
 * - Single semantic `<FeaturedProjectList>` morphing cleanly between desktop fine-pointer rows
 *   and mobile/tablet/touch/reduced-motion visible `4:3` editorial gallery (zero duplicate links).
 * - Lazy IntersectionObserver preview image preloading (`useProjectImagePreload`).
 * - Restrained ScrollTrigger staggered row entrance (`createSelectedWorkReveal`).
 * - Centered magnetic curved-fill `MoreWorkButton` (`More work ⁶`) navigating to `/work`.
 */
export function SelectedWork({
  id = "selected-work",
  headingAs = "h2",
  projects: featuredProjects,
  totalPublishedCount,
  sectionLabel = homepageSelectedWorkConfig.sectionLabel,
  showCategory = homepageSelectedWorkConfig.showProjectCategory,
  showYear = homepageSelectedWorkConfig.showProjectYear,
  showMoreWork = true,
  forceGalleryLayout = false,
  disableMotion = false,
  playImmediately = false,
  replayKey = 0,
  firstItemOverrideSrc,
  disableTransition = false,
  className,
}: SelectedWorkProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const footerRef = useRef<HTMLDivElement | null>(null);
  const rowRefs = useRef<Array<HTMLLIElement | null>>([]);

  const { motionProfile, isReducedMotion } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const isSimplified = motionProfile === "simplified";
  const resolvedLayoutMode = forceGalleryLayout || effectiveReduced ? "gallery" : "auto";
  const headingId = id ? `${id}-heading` : undefined;

  const registerRowElement = useCallback((index: number, node: HTMLLIElement | null) => {
    rowRefs.current[index] = node;
  }, []);

  // Preload preview-sized real imagery only when Selected Work nears the viewport
  useProjectImagePreload({
    sectionRef,
    projects: featuredProjects,
    enabled: !effectiveReduced,
  });

  // Coordinated restrained ScrollTrigger row entrance
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || effectiveReduced) {
      return;
    }

    const activeRows = rowRefs.current
      .slice(0, featuredProjects.length)
      .filter((node): node is HTMLLIElement => node !== null);

    if (activeRows.length === 0) {
      return;
    }

    let cleanupReveal: (() => void) | null = null;
    try {
      cleanupReveal = createSelectedWorkReveal(
        {
          section,
          header: headerRef.current,
          rows: activeRows,
          footerAction: footerRef.current,
        },
        {
          duration: homepageProjectMotionConfig.rowRevealDuration,
          stagger: homepageProjectMotionConfig.rowRevealStagger,
          distancePx: homepageProjectMotionConfig.rowRevealDistancePx,
          simplified: isSimplified,
          playImmediately,
        }
      );
    } catch {
      // Fail-open safeguard: keep all project rows cleanly visible
    }

    return () => {
      cleanupReveal?.();
      cleanupReveal = null;
    };
  }, [featuredProjects.length, effectiveReduced, isSimplified, playImmediately, replayKey]);

  return (
    <ProjectPreviewProvider
      projects={featuredProjects}
      listRef={listRef}
      disabled={effectiveReduced || forceGalleryLayout}
    >
      <section
        ref={sectionRef}
        id={id}
        data-surface="light"
        data-selected-work=""
        data-selected-work-layout={resolvedLayoutMode}
        data-selected-work-reduced={effectiveReduced ? "true" : "false"}
        aria-labelledby={headingId}
        className={cn("selected-work-section", className)}
      >
        <div className="selected-work-container">
          <SelectedWorkHeader ref={headerRef} id={headingId} label={sectionLabel} as={headingAs} />

          <FeaturedProjectList
            listRef={listRef}
            projects={featuredProjects}
            showCategory={showCategory}
            showYear={showYear}
            layoutMode={resolvedLayoutMode}
            registerRowElement={registerRowElement}
            firstItemOverrideSrc={firstItemOverrideSrc}
            disableTransition={disableTransition}
          />

          {showMoreWork ? (
            <div ref={footerRef} className="selected-work-footer">
              <MoreWorkButton
                projectCount={totalPublishedCount}
                disableMotion={effectiveReduced}
                disableTransition={disableTransition}
              />
            </div>
          ) : null}
        </div>
      </section>
    </ProjectPreviewProvider>
  );
}
