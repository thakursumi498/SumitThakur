"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FileText } from "lucide-react";
import { AboutConclusionCurve } from "@/components/about/AboutConclusion";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TechnologyIcon } from "@/components/skills/TechnologyIcon";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { processConfig, processMotionConfig } from "@/config/process";
import { DELIVERABLE_TIER_LABELS } from "@/config/services";
import {
  ensureGsapRegistered,
  gsap,
  refreshScrollTrigger,
  scrollToAnchor,
  ScrollTrigger,
  useGSAP,
} from "@/lib/animations";
import {
  applyServiceProcessContext,
  clampProcessProgress,
  resolveActiveProcessStageIndex,
} from "@/lib/process/selectors";
import type { PublishedProcessStage, PublishedServiceProcessVariation } from "@/types/process";
import { cn } from "@/lib/utils";
import { ProcessIterationDiagram, ProcessVisualRenderer } from "./visuals/ProcessVisuals";

export interface ProcessExperienceProps {
  stages: readonly PublishedProcessStage[];
  variations?: readonly PublishedServiceProcessVariation[];
  sectionId?: string;
  chapterHeadingAs?: "h3" | "h4";
  precedingSurface?: "light" | "off-white";
  disableMotion?: boolean;
  disableTransition?: boolean;
}

/**
 * Animated Tabular Stage Counter (`01 / 06`) with directional clipped vertical transition
 * and latest-state-wins GSAP interruption safety (Prompt 29 Sections 22–23).
 */
function ProcessStageCounter({
  activeNumber,
  totalCount,
  disableMotion,
}: {
  activeNumber: string;
  totalCount: number;
  disableMotion: boolean;
}) {
  const numRef = useRef<HTMLSpanElement | null>(null);
  const prevNumberRef = useRef<string>(activeNumber);
  const formattedTotal = String(totalCount).padStart(2, "0");

  useGSAP(
    () => {
      const el = numRef.current;
      const prev = prevNumberRef.current;
      prevNumberRef.current = activeNumber;
      if (!el || disableMotion || prev === activeNumber) return;

      ensureGsapRegistered();
      gsap.killTweensOf(el);
      const direction = Number(activeNumber) >= Number(prev) ? 1 : -1;
      gsap.fromTo(
        el,
        { yPercent: direction * 90, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: processMotionConfig.stageCounterDuration,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: numRef, dependencies: [activeNumber, disableMotion] }
  );

  return (
    <div
      className="proc-counter"
      aria-label={`Stage ${Number(activeNumber)} of ${totalCount}`}
      data-process-counter=""
    >
      <span className="proc-counter-slot" aria-hidden="true">
        <span ref={numRef} className="proc-counter-active">
          {activeNumber}
        </span>
      </span>
      <span className="proc-counter-sep" aria-hidden="true">
        /
      </span>
      <span className="proc-counter-total" aria-hidden="true">
        {formattedTotal}
      </span>
    </div>
  );
}

/**
 * Individual Process Chapter Section (Prompt 29 Sections 29–49, 56–58).
 */
function ProcessChapter({
  stage,
  headingAs,
  isActive,
  disableMotion,
  disableTransition,
}: {
  stage: PublishedProcessStage;
  headingAs: "h3" | "h4";
  isActive: boolean;
  disableMotion: boolean;
  disableTransition: boolean;
}) {
  const Heading = headingAs;
  const chapterHeadingId = `${stage.anchorId}-heading`;

  return (
    <section
      id={stage.anchorId}
      aria-labelledby={chapterHeadingId}
      data-process-chapter={stage.slug}
      data-active={isActive ? "true" : "false"}
      className="proc-chapter"
    >
      <div className="proc-chapter-meta">
        <span className="proc-chapter-num" aria-hidden="true">
          {stage.formattedNumber}
        </span>
        {stage.eyebrow ? <span className="proc-chapter-eyebrow">{stage.eyebrow}</span> : null}
      </div>

      <Heading id={chapterHeadingId} className="proc-chapter-title">
        {stage.title}
      </Heading>

      <p className="proc-chapter-summary">{stage.summary}</p>
      <p className="proc-chapter-desc">{stage.description}</p>

      {stage.objective ? (
        <div className="proc-chapter-objective">
          <p className="proc-block-eyebrow">Stage focus</p>
          <p className="proc-objective-copy">{stage.objective}</p>
        </div>
      ) : null}

      {stage.activities.length > 0 ? (
        <div className="proc-chapter-block">
          <p className="proc-block-eyebrow">What this stage can include</p>
          <ul role="list" className="proc-activities-grid">
            {stage.activities.map((activity) => (
              <li key={activity.id} className="proc-activity-item">
                <div className="proc-activity-head">
                  <span className="proc-activity-title">{activity.title}</span>
                  <span className="proc-tier-tag">{DELIVERABLE_TIER_LABELS[activity.tier]}</span>
                </div>
                <p className="proc-activity-desc">{activity.description}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="proc-chapter-visual">
        <ProcessVisualRenderer
          visual={stage.visual}
          stageNumber={stage.formattedNumber}
          disableMotion={disableMotion}
        />
      </div>

      {stage.potentialDeliverables.length > 0 ? (
        <div className="proc-chapter-block">
          <p className="proc-block-eyebrow">Potential outputs</p>
          <ul role="list" className="proc-deliverables-list">
            {stage.potentialDeliverables.map((deliv) => (
              <li key={deliv.id} className="proc-deliverable-row">
                <FileText
                  className="proc-deliverable-icon h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <div className="proc-deliverable-body">
                  <div className="proc-activity-head">
                    <span className="proc-deliverable-title">{deliv.title}</span>
                    <span className="proc-tier-tag">{DELIVERABLE_TIER_LABELS[deliv.tier]}</span>
                  </div>
                  <p className="proc-activity-desc">{deliv.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {stage.collaborationNotes ? (
        <div className="proc-collab-callout">
          <p className="proc-block-eyebrow">Collaboration touchpoint</p>
          <p className="proc-collab-copy">{stage.collaborationNotes}</p>
        </div>
      ) : null}

      {stage.technologies.length > 0 ? (
        <div className="proc-chapter-block">
          <div className="proc-block-head-row">
            <p className="proc-block-eyebrow">Relevant technologies</p>
            <TransitionLink
              href="/skills"
              transitionTitle="Skills"
              disableTransition={disableTransition}
              className="proc-skills-link"
            >
              <span>Explore technical stack</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </TransitionLink>
          </div>
          <ul role="list" className="proc-tech-list">
            {stage.technologies.map((tech) => (
              <li key={tech.id} className="proc-tech-chip">
                <TechnologyIcon
                  icon={tech.icon}
                  brandColor={tech.brandColor}
                  size="sm"
                  colorMode="brand"
                  surface="dark"
                />
                <span>{tech.name}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {stage.relatedProjects.length > 0 ? (
        <div className="proc-chapter-block">
          <p className="proc-block-eyebrow">Related portfolio work</p>
          <ul role="list" className="proc-project-links">
            {stage.relatedProjects.map((proj) => (
              <li key={proj.id}>
                <TransitionLink
                  href={proj.href}
                  transitionTitle={proj.title}
                  disableTransition={disableTransition}
                  className="proc-project-pill"
                >
                  <span>{proj.title}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </TransitionLink>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

/**
 * Cinematic Charcoal Sticky Process Experience (Prompt 29 Sections 18–28, 50, 59–61, 83–85).
 *
 * Uses native CSS `position: sticky` on desktop (`>= 1024px` and height `>= 660px`),
 * ONE scoped GSAP `ScrollTrigger` driving the GPU `scaleY` progress track + active chapter
 * index (zero per-frame React re-renders), and listens cleanly to ResizeObserver +
 * `portfolio:layout-settled` events when the Services accordion above resizes.
 */
export function ProcessExperience({
  stages,
  variations = [],
  sectionId = "process-workflow",
  chapterHeadingAs = "h3",
  precedingSurface = "light",
  disableMotion = false,
  disableTransition = false,
}: ProcessExperienceProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const chaptersColRef = useRef<HTMLDivElement | null>(null);

  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  const { stages: displayedStages, activeVariation } = useMemo(
    () => applyServiceProcessContext(stages, variations, selectedServiceId),
    [stages, variations, selectedServiceId]
  );

  const safeActiveIndex = Math.min(activeIndex, Math.max(0, displayedStages.length - 1));
  const activeStage = displayedStages[safeActiveIndex];

  const handleContextSelect = useCallback((serviceId: string | null) => {
    setSelectedServiceId(serviceId);
    setActiveIndex(0);
  }, []);

  const handleStageLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, stage: PublishedProcessStage, index: number) => {
      event.preventDefault();
      setActiveIndex(index);
      const isKeyboard = event.detail === 0;
      scrollToAnchor(`#${stage.anchorId}`, {
        updateHash: processConfig.navigation.supportDeepLinks,
        headerOffset: 96,
        immediate: effectiveReduced,
        focusTarget: isKeyboard,
      });
    },
    [effectiveReduced]
  );

  // Refresh ScrollTrigger cleanly when process context changes displayed stages
  useEffect(() => {
    if (displayedStages.length === 0) return;
    const id = window.setTimeout(() => refreshScrollTrigger(), 60);
    return () => window.clearTimeout(id);
  }, [displayedStages.length, selectedServiceId]);

  // Single scoped ScrollTrigger driving GPU scaleY progress + active chapter detection
  useGSAP(
    () => {
      const root = sectionRef.current;
      const chaptersCol = chaptersColRef.current;
      const progressBar = progressBarRef.current;
      if (!root || !chaptersCol || displayedStages.length === 0) return;

      const chapters = Array.from(
        chaptersCol.querySelectorAll<HTMLElement>("[data-process-chapter]")
      );
      if (chapters.length === 0) return;

      ensureGsapRegistered();
      let chapterTops: number[] = [];
      let lastReported = -1;

      const measureTops = () => {
        chapterTops = chapters.map((el) => el.getBoundingClientRect().top + window.scrollY);
      };

      const syncActive = (trigger: ScrollTrigger) => {
        const nextIndex = resolveActiveProcessStageIndex(
          chapterTops,
          trigger.scroll(),
          window.innerHeight,
          processMotionConfig.activationRatio,
          trigger.progress >= 0.985
        );
        if (nextIndex !== lastReported) {
          lastReported = nextIndex;
          setActiveIndex(nextIndex);
        }
        if (progressBar && effectiveReduced) {
          const pct = clampProcessProgress(
            displayedStages.length <= 1 ? 1 : nextIndex / (displayedStages.length - 1)
          );
          progressBar.style.transform = `scaleY(${pct})`;
        }
      };

      measureTops();

      ScrollTrigger.create({
        trigger: chaptersCol,
        start: "top 42%",
        end: "bottom 58%",
        animation:
          progressBar && !effectiveReduced
            ? gsap.fromTo(progressBar, { scaleY: 0 }, { scaleY: 1, ease: "none" })
            : undefined,
        scrub: effectiveReduced ? false : processMotionConfig.progressScrub,
        onRefresh(trigger) {
          measureTops();
          syncActive(trigger);
        },
        onUpdate(trigger) {
          syncActive(trigger);
        },
      });

      let timer: number | undefined;
      const scheduleRefresh = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => refreshScrollTrigger(), 80);
      };

      const ro = new ResizeObserver(scheduleRefresh);
      ro.observe(chaptersCol);
      window.addEventListener("resize", scheduleRefresh);
      window.addEventListener("portfolio:layout-settled", scheduleRefresh);

      let cancelled = false;
      document.fonts?.ready.then(() => {
        if (!cancelled) scheduleRefresh();
      });

      return () => {
        cancelled = true;
        window.clearTimeout(timer);
        ro.disconnect();
        window.removeEventListener("resize", scheduleRefresh);
        window.removeEventListener("portfolio:layout-settled", scheduleRefresh);
      };
    },
    {
      scope: sectionRef,
      dependencies: [displayedStages.length, selectedServiceId, effectiveReduced],
      revertOnUpdate: true,
    }
  );

  if (displayedStages.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      id={sectionId}
      data-surface="dark"
      data-header-theme="dark"
      data-process-experience=""
      aria-label="Service delivery workflow"
      className="proc-experience-section"
    >
      <AboutConclusionCurve precedingSurface={precedingSurface} disableMotion={effectiveReduced} />

      <div className="about-container proc-experience-body">
        {/* Optional Service-Specific Context Selector (only when approved variations exist) */}
        {processConfig.context.enabled && variations.length > 0 ? (
          <div className="proc-context-bar" data-process-context-selector="">
            <div className="proc-context-head">
              <p className="proc-eyebrow-dark">Workflow perspective</p>
              {activeVariation ? (
                <p className="proc-context-summary">{activeVariation.summary}</p>
              ) : null}
            </div>
            <div
              role="group"
              aria-label="Filter process workflow by service"
              className="proc-context-pills"
            >
              <button
                type="button"
                aria-pressed={selectedServiceId === null}
                onClick={() => handleContextSelect(null)}
                className={cn(
                  "proc-context-pill",
                  selectedServiceId === null && "proc-context-pill--active"
                )}
              >
                {processConfig.context.defaultLabel}
              </button>
              {variations.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={selectedServiceId === v.serviceId}
                  onClick={() => handleContextSelect(v.serviceId)}
                  className={cn(
                    "proc-context-pill",
                    selectedServiceId === v.serviceId && "proc-context-pill--active"
                  )}
                >
                  {v.serviceLabel}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Mobile Compact Collapsible Stage Directory (< 1024px) */}
        {displayedStages.length >= 2 ? (
          <details className="proc-mobile-index" data-process-mobile-index="">
            <summary className="proc-mobile-index-summary">
              <span>
                {processConfig.experience.navLabel} ·{" "}
                <strong className="proc-mobile-index-current">
                  {activeStage?.formattedNumber} {activeStage?.shortTitle}
                </strong>
              </span>
              <span className="proc-mobile-index-count" aria-hidden="true">
                {displayedStages.length} stages
              </span>
            </summary>
            <nav aria-label="Jump to workflow stage" className="proc-mobile-index-nav">
              <ol role="list" className="proc-mobile-index-list">
                {displayedStages.map((stage, idx) => (
                  <li key={stage.id}>
                    <a
                      href={`#${stage.anchorId}`}
                      aria-current={idx === safeActiveIndex ? "location" : undefined}
                      onClick={(e) => handleStageLinkClick(e, stage, idx)}
                      className="proc-mobile-index-link"
                    >
                      <span className="proc-nav-num" aria-hidden="true">
                        {stage.formattedNumber}
                      </span>
                      <span>{stage.shortTitle}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </details>
        ) : null}

        <div className="proc-split-grid">
          {/* Left 35%: Native CSS Sticky Editorial Header, Counter & Vertical Progress Timeline */}
          <aside className="proc-sticky-col" data-process-sticky-header="">
            <p className="proc-eyebrow-dark">{processConfig.experience.eyebrow}</p>
            <p className="proc-sticky-heading">{processConfig.experience.headline}</p>

            {activeStage ? (
              <ProcessStageCounter
                activeNumber={activeStage.formattedNumber}
                totalCount={displayedStages.length}
                disableMotion={effectiveReduced}
              />
            ) : null}

            {displayedStages.length >= 2 ? (
              <nav aria-label={processConfig.experience.navLabel} className="proc-timeline-nav">
                <div className="proc-timeline-track" aria-hidden="true">
                  <span ref={progressBarRef} className="proc-timeline-fill" />
                </div>

                <ol role="list" className="proc-timeline-list">
                  {displayedStages.map((stage, idx) => {
                    const isActive = idx === safeActiveIndex;
                    const isPassed = idx < safeActiveIndex;
                    return (
                      <li
                        key={stage.id}
                        className="proc-timeline-item"
                        data-state={isActive ? "active" : isPassed ? "passed" : "upcoming"}
                      >
                        <a
                          href={`#${stage.anchorId}`}
                          aria-current={isActive ? "location" : undefined}
                          onClick={(e) => handleStageLinkClick(e, stage, idx)}
                          className="proc-timeline-link"
                        >
                          <span className="proc-timeline-dot" aria-hidden="true" />
                          <span className="proc-nav-num" aria-hidden="true">
                            {stage.formattedNumber}
                          </span>
                          <span className="proc-timeline-label">{stage.shortTitle}</span>
                        </a>
                      </li>
                    );
                  })}
                </ol>
              </nav>
            ) : null}
          </aside>

          {/* Right 65%: Scrollable Semantic Process Chapters + Iterative Feedback Diagram */}
          <div ref={chaptersColRef} className="proc-chapters-col">
            {displayedStages.map((stage, idx) => (
              <ProcessChapter
                key={stage.id}
                stage={stage}
                headingAs={chapterHeadingAs}
                isActive={idx === safeActiveIndex}
                disableMotion={effectiveReduced}
                disableTransition={disableTransition}
              />
            ))}

            <ProcessIterationDiagram
              stages={displayedStages}
              summary={processConfig.experience.iterationSummary}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
