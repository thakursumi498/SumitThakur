"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { ProjectPreviewImage } from "@/components/projects/ProjectPreviewImage";
import { TransitionLink } from "@/components/transitions";
import { ArrowLeft, ArrowRight, ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import {
  ensureGsapRegistered,
  gsap,
  refreshScrollTrigger,
  ScrollTrigger,
  scrollToPosition,
  useGSAP,
} from "@/lib/animations";
import {
  computeHorizontalCardOffset,
  computeHorizontalProgress,
  computeHorizontalTravel,
  computePinScrollTargetY,
  resolveActiveHorizontalCardIndex,
  scrollChoreographyConfig,
} from "@/lib/motion";
import { getProjectCaseStudyHref, getProjectThumbnailMedia } from "@/lib/projects/projectListing";
import type { ProjectListing } from "@/types";
import { cn } from "@/lib/utils";
import { RevealHeading } from "./RevealHeading";

export interface HorizontalShowcaseProps {
  /** Verified published project listings rendered in canonical display order */
  projects: readonly ProjectListing[];
  id?: string;
  eyebrow?: string;
  heading?: string;
  headingAs?: "h2" | "h3";
  /** Disable pinning/motion cleanly for static playgrounds or overrides */
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Signature Phase 8.3 Horizontal Selected-Work Showcase (Sections 06–11, 26–31).
 *
 * Progressive-enhancement responsive behavior:
 * - Desktop (`>= 1024px`, fine pointer, non-reduced, `horizontalShowcaseEnabled`):
 *   GSAP `matchMedia` pins the stage and translates the horizontal track strictly by
 *   measured live overflow (`max(0, track.scrollWidth - viewport.clientWidth)`), with
 *   `invalidateOnRefresh: true` and zero pinning when content fits naturally.
 * - Tablet, Mobile & Reduced Motion:
 *   Zero pinning — renders a native touch-swipeable horizontal gallery (`overflow-x: auto;
 *   scroll-snap-type: x mandatory`) synchronized with the progress bar and Prev/Next buttons.
 * - Phase 8.2 Coordination (Section 30):
 *   Uses crisp optimized `<Image>` + subtle CSS hover zoom rather than per-card WebGL contexts
 *   or competing floating previews inside the pinned stage.
 * - Full Keyboard & Accessibility Support (Sections 11 & 31):
 *   Prev/Next buttons, step indicators, and `onFocus` card tracking map cleanly into either
 *   Lenis pinned scroll coordinates or native horizontal `scrollTo`, keeping every offscreen
 *   link reachable without scroll traps.
 */
export function HorizontalShowcase({
  projects,
  id = "project-showcase",
  eyebrow = "Project Reel",
  heading = "Selected projects, up close.",
  headingAs = "h2",
  disableMotion = false,
  disableTransition = false,
  className,
}: HorizontalShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const activeIndexRef = useRef(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced =
    disableMotion ||
    isReducedMotion ||
    motionProfile === "reduced" ||
    !scrollChoreographyConfig.enabled;
  const allowDesktopPin = !effectiveReduced && scrollChoreographyConfig.horizontalShowcaseEnabled;

  const total = projects.length;
  const headingId = `${id}-heading`;

  const syncProgressDom = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
      }
      const nextIndex = resolveActiveHorizontalCardIndex(clamped, total);
      if (nextIndex !== activeIndexRef.current) {
        activeIndexRef.current = nextIndex;
        setActiveIndex(nextIndex);
      }
    },
    [total]
  );

  // Desktop GSAP matchMedia horizontal pinning (automatically cleans up < 1024px or reduced motion)
  useGSAP(
    () => {
      const section = sectionRef.current;
      const pinStage = pinStageRef.current;
      const viewport = viewportRef.current;
      const track = trackRef.current;

      if (!section || !pinStage || !viewport || !track || total <= 1) {
        return;
      }

      section.dataset.horizontalMode = "native";

      if (!allowDesktopPin || motionProfile === "simplified") {
        return;
      }

      ensureGsapRegistered();

      const mm = gsap.matchMedia();
      mm.add(
        "(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
        () => {
          const measureTravel = () =>
            computeHorizontalTravel(track.scrollWidth, viewport.clientWidth).travelPx;

          if (measureTravel() <= 0) {
            section.dataset.horizontalMode = "static";
            return;
          }

          // Clear any native scrollLeft carried over from a narrower viewport before pinning
          viewport.scrollLeft = 0;
          section.dataset.horizontalMode = "pinned";

          const tween = gsap.to(track, {
            x: () => -measureTravel(),
            ease: "none",
            scrollTrigger: {
              trigger: pinStage,
              start: "top top",
              end: () => `+=${Math.max(1, measureTravel())}`,
              pin: true,
              pinSpacing: true,
              scrub: scrollChoreographyConfig.scrubIntensity,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                syncProgressDom(self.progress);
              },
              onRefresh: (self) => {
                syncProgressDom(self.progress);
              },
            },
          });

          pinTriggerRef.current = tween.scrollTrigger ?? null;

          return () => {
            pinTriggerRef.current = null;
            gsap.set(track, { clearProps: "transform" });
            section.dataset.horizontalMode = "native";
          };
        }
      );

      // Re-measure cleanly if card dimensions shift after fonts or responsive layout settle
      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver(() => {
              if (pinTriggerRef.current) {
                refreshScrollTrigger();
              }
            })
          : null;
      resizeObserver?.observe(track);

      return () => {
        resizeObserver?.disconnect();
        pinTriggerRef.current = null;
        mm.revert();
      };
    },
    {
      scope: sectionRef,
      dependencies: [allowDesktopPin, total, syncProgressDom],
      revertOnUpdate: true,
    }
  );

  // Synchronize progress bar and active index in native horizontal scroll mode (mobile/tablet/reduced)
  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track || total <= 1) return;

    const handleNativeScroll = () => {
      if (pinTriggerRef.current) return;
      const maxTravel = computeHorizontalTravel(track.scrollWidth, viewport.clientWidth).travelPx;
      const progress = computeHorizontalProgress(viewport.scrollLeft, maxTravel);
      syncProgressDom(progress);
    };

    viewport.addEventListener("scroll", handleNativeScroll, { passive: true });
    return () => {
      viewport.removeEventListener("scroll", handleNativeScroll);
    };
  }, [total, syncProgressDom]);

  const navigateToCard = useCallback(
    (targetIndex: number, options?: { announce?: boolean }) => {
      const clampedIndex = Math.max(0, Math.min(total - 1, targetIndex));
      const viewport = viewportRef.current;
      const track = trackRef.current;
      const card = cardRefs.current[clampedIndex];
      if (!viewport || !track || !card) return;

      if (options?.announce) {
        const targetProject = projects[clampedIndex];
        if (targetProject) {
          setAnnouncement(`Showing ${targetProject.name} (${clampedIndex + 1} of ${total})`);
        }
      }

      const { travelPx } = computeHorizontalTravel(track.scrollWidth, viewport.clientWidth);
      if (travelPx <= 0) return;

      const leadingGutter = parseFloat(window.getComputedStyle(track).paddingLeft) || 0;
      const targetOffset = computeHorizontalCardOffset(
        card.offsetLeft,
        card.offsetWidth,
        viewport.clientWidth,
        travelPx,
        leadingGutter
      );

      const st = pinTriggerRef.current;
      if (st) {
        const ratio =
          clampedIndex === 0
            ? 0
            : clampedIndex === total - 1
              ? 1
              : computeHorizontalProgress(targetOffset, travelPx);
        const targetY = computePinScrollTargetY(st.start, st.end, ratio);
        scrollToPosition(targetY, {
          duration: effectiveReduced ? 0 : 0.72,
          immediate: effectiveReduced,
        });
        return;
      }

      viewport.scrollTo({
        left: targetOffset,
        behavior: effectiveReduced ? "auto" : "smooth",
      });
    },
    [projects, total, effectiveReduced]
  );

  const handleCardFocus = useCallback(
    (index: number) => {
      const viewport = viewportRef.current;
      const card = cardRefs.current[index];
      if (!viewport || !card) return;

      const vpRect = viewport.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const isFullyVisible = cardRect.left >= vpRect.left - 8 && cardRect.right <= vpRect.right + 8;
      if (!isFullyVisible) {
        navigateToCard(index);
      }
    },
    [navigateToCard]
  );

  if (total === 0) return null;

  const activeProject = projects[activeIndex] ?? projects[0]!;

  return (
    <section
      ref={sectionRef}
      id={id}
      data-surface="off-white"
      data-horizontal-showcase=""
      data-horizontal-mode="native"
      aria-labelledby={headingId}
      className={cn("hs-section", className)}
    >
      <div ref={pinStageRef} data-horizontal-pin="" className="hs-stage">
        {/* Editorial Header & Accessible Controls */}
        <div className="hs-header">
          <div className="hs-header-copy">
            <p className="hs-eyebrow">
              {eyebrow} · {String(total).padStart(2, "0")} Projects
            </p>
            <RevealHeading
              as={headingAs}
              id={headingId}
              splitBy="lines"
              disabled={effectiveReduced}
              className="hs-heading"
            >
              {heading}
            </RevealHeading>
          </div>

          <div className="hs-controls">
            <div className="hs-readout">
              <span className="hs-counter">
                {String(activeIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
              <span className="hs-active-name">{activeProject.name}</span>
            </div>
            <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
              {announcement}
            </p>

            <div className="hs-nav-buttons" role="group" aria-label="Showcase project controls">
              <button
                type="button"
                onClick={() => navigateToCard(activeIndex - 1, { announce: true })}
                disabled={activeIndex <= 0}
                aria-label="Previous project"
                className="hs-nav-btn"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigateToCard(activeIndex + 1, { announce: true })}
                disabled={activeIndex >= total - 1}
                aria-label="Next project"
                className="hs-nav-btn"
              >
                <ArrowRight
                  className="h-4 w-4"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Viewport & Editorial Project Track */}
        <div ref={viewportRef} data-horizontal-viewport="" className="hs-viewport">
          <div ref={trackRef} data-horizontal-track="" className="hs-track">
            {projects.map((project, index) => {
              const href = getProjectCaseStudyHref(project);
              const media = getProjectThumbnailMedia(project);
              const isCurrent = index === activeIndex;

              const cardBody = (
                <TransitionLink
                  href={href}
                  prefetch={false}
                  transitionTitle={project.name}
                  disableTransition={disableTransition}
                  onFocus={() => handleCardFocus(index)}
                  className="hs-card-link"
                >
                  <div className="hs-card-media">
                    <div className="hs-card-media-inner">
                      <ProjectPreviewImage
                        project={project}
                        media={media}
                        index={index}
                        total={total}
                        decorative
                        sizes="(max-width: 767px) 84vw, (max-width: 1023px) 72vw, 48vw"
                      />
                    </div>
                  </div>

                  <div className="hs-card-meta">
                    <div className="hs-card-meta-top">
                      <span className="hs-card-num">{String(index + 1).padStart(2, "0")}</span>
                      <span className="hs-card-category">{project.category}</span>
                      <span className="hs-card-arrow" aria-hidden="true">
                        <ArrowUpRight
                          className="h-4 w-4"
                          strokeWidth={ICON_STROKE_WIDTH}
                          focusable="false"
                        />
                      </span>
                    </div>

                    <h3 className="hs-card-title">{project.name}</h3>
                    <p className="hs-card-desc">{project.shortDescription}</p>
                  </div>
                </TransitionLink>
              );

              return (
                <article
                  key={project.id}
                  ref={(node) => {
                    cardRefs.current[index] = node;
                  }}
                  data-horizontal-card={project.slug}
                  data-active={isCurrent ? "true" : "false"}
                  className="hs-card"
                >
                  {effectiveReduced ? (
                    cardBody
                  ) : (
                    <CursorTarget mode="project" label="View" as="div">
                      {cardBody}
                    </CursorTarget>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        {/* Minimal Progress Strip & Accessible Project Step Indicators */}
        <div className="hs-footer">
          <div className="hs-progress-track" aria-hidden="true">
            <div
              ref={progressFillRef}
              data-horizontal-progress-fill=""
              style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
              className="hs-progress-fill"
            />
          </div>

          <div className="hs-dots" role="group" aria-label="Jump to project in reel">
            {projects.map((project, index) => {
              const isCurrent = index === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => navigateToCard(index, { announce: true })}
                  aria-label={`Show ${project.name} (${index + 1} of ${total})`}
                  aria-pressed={isCurrent}
                  data-active={isCurrent ? "true" : "false"}
                  className="hs-dot"
                >
                  <span className="hs-dot-pip" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
