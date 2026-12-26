"use client";

import { useCallback, useEffect, useMemo, useRef, type MouseEvent, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { personalIdentityConfig } from "@/config/personal";
import { useActiveChapter } from "@/hooks/useActiveChapter";
import {
  ensureGsapRegistered,
  gsap,
  scrollToAnchor,
  subscribeScrollSnapshot,
  useGSAP,
} from "@/lib/animations";
import type { AboutPageChapter } from "@/types/personal";
import { cn } from "@/lib/utils";

export interface AboutPageCoordinatorProps {
  chapters: readonly AboutPageChapter[];
  /** Hero & opening profile rendered above the optional editorial page index so the hero remains uncluttered */
  hero?: ReactNode;
  children: ReactNode;
  disableMotion?: boolean;
  showChapterBar?: boolean;
  className?: string;
}

/**
 * Coordinates three page-wide About page experiences cleanly while keeping `/about` itself
 * a Server Component (Prompt 25 Sections 63–67):
 *
 * 1. Dynamic contextual navigation contrast (`data-nav-surface="dark" | "light"` on `<html>`)
 *    synced with `[data-about-surface-band]` sections via the single global scroll snapshot
 *    store (zero React re-renders during scroll, zero flickering).
 * 2. Concise About Page Chapter Navigation derived strictly from rendered sections
 *    (native `<a href="#...">` + Lenis `scrollToAnchor`, sticky offset, keyboard accessible,
 *    zero URL fragment spam during passive scrolling).
 * 3. Document-geometry-accurate GPU `scaleX` reading progress indicator inside the page index.
 */
export function AboutPageCoordinator({
  chapters,
  hero,
  children,
  disableMotion = false,
  showChapterBar = true,
  className,
}: AboutPageCoordinatorProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const shouldShowBar =
    showChapterBar &&
    personalIdentityConfig.chapterNavigation.enabled &&
    chapters.length >= personalIdentityConfig.chapterNavigation.minimumChapters;

  const chapterIds = useMemo(() => chapters.map((c) => c.id), [chapters]);

  const { activeSlug, setActiveSlug } = useActiveChapter({
    containerRef: rootRef,
    chapterSlugs: chapterIds,
    enabled: shouldShowBar,
  });

  // 1. Contextual navigation theme observer (zero React re-renders; updates html[data-nav-surface])
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let lastSurface: string | null = null;
    const probeY = 56;

    const evaluate = () => {
      const bands = root.querySelectorAll<HTMLElement>("[data-about-surface-band]");
      let active: "dark" | "light" = "light";
      for (const band of bands) {
        const rect = band.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom > probeY) {
          active = band.dataset.aboutSurfaceBand === "dark" ? "dark" : "light";
          break;
        }
      }
      if (active !== lastSurface) {
        lastSurface = active;
        document.documentElement.dataset.navSurface = active;
      }
    };

    evaluate();
    const unsubscribe = subscribeScrollSnapshot(evaluate);

    return () => {
      unsubscribe();
      delete document.documentElement.dataset.navSurface;
    };
  }, []);

  // 2. Document-geometry-driven GPU scaleX reading progress indicator
  useGSAP(
    () => {
      const root = rootRef.current;
      const fill = progressFillRef.current;
      if (!root || !fill || !shouldShowBar) return;

      if (effectiveReduced) {
        gsap.set(fill, { scaleX: 1, transformOrigin: "left center" });
        return;
      }

      ensureGsapRegistered();
      gsap.fromTo(
        fill,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.25,
          },
        }
      );
    },
    { scope: rootRef, dependencies: [shouldShowBar, effectiveReduced], revertOnUpdate: true }
  );

  const handleSelectChapter = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, id: string) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      event.preventDefault();
      setActiveSlug(id);

      const isKeyboard = event.detail === 0;
      scrollToAnchor(`#${id}`, {
        updateHash: true,
        headerOffset: personalIdentityConfig.chapterNavigation.headerOffsetPx,
        immediate: effectiveReduced,
        focusTarget: isKeyboard,
      });
    },
    [effectiveReduced, setActiveSlug]
  );

  return (
    <div ref={rootRef} data-about-coordinator="" className={cn("relative", className)}>
      {hero}

      {shouldShowBar ? (
        <div className="pi-chapter-bar" data-about-chapter-bar="">
          <div className="about-container pi-chapter-bar-inner">
            <nav aria-label="About page sections" className="pi-chapter-nav">
              <ol role="list" className="pi-chapter-list">
                {chapters.map((chapter) => {
                  const isActive = activeSlug === chapter.id;
                  return (
                    <li key={chapter.id} className="pi-chapter-item">
                      <a
                        href={`#${chapter.id}`}
                        aria-current={isActive ? "location" : undefined}
                        onClick={(event) => handleSelectChapter(event, chapter.id)}
                        className="pi-chapter-link"
                        data-active={isActive ? "true" : "false"}
                      >
                        <span className="pi-chapter-num" aria-hidden="true">
                          {chapter.formattedNumber}
                        </span>
                        <span>{chapter.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
          <div className="pi-chapter-progress-track" aria-hidden="true">
            <div ref={progressFillRef} className="pi-chapter-progress-fill" />
          </div>
        </div>
      ) : null}

      {children}
    </div>
  );
}
