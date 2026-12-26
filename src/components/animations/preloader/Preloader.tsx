"use client";

import { useEffect, useRef } from "react";
import { preloaderConfig } from "@/config/preloader";
import { buildCurvedOverlayPath, ensureGsapRegistered, gsap } from "@/lib/animations";
import type { PreloaderPlaybackMode, PreloaderState } from "@/types/preloader";
import { CurvedOverlay } from "./CurvedOverlay";
import { GreetingSequence } from "./GreetingSequence";

export interface PreloaderProps {
  /** Monotonic playback run identifier — ensures Strict Mode & replays mount cleanly */
  runId: number;
  /** Playback mode (full production intro or dev preview slice) */
  mode: PreloaderPlaybackMode;
  /** True on touch/mobile viewports to select a lighter curve depth and brisker exit */
  useSimplifiedCurve: boolean;
  /** Reports state transitions (`greetings`, `exiting`) back to PreloaderProvider */
  onStageChange: (stage: Extract<PreloaderState, "greetings" | "exiting">) => void;
  /** Called upon clean timeline completion */
  onComplete: () => void;
  /** Called on user keyboard skip */
  onSkip: () => void;
  /** Called on any animation runtime failure so the overlay always fails open */
  onError: (reason: string) => void;
}

/**
 * Fullscreen cinematic preloader driven by ONE coordinated GSAP timeline.
 *
 * Mounts strictly while `PreloaderProvider` is active and unmounts immediately upon
 * completion, skip, or error — leaving zero persistent DOM nodes, zero active loops,
 * and zero permanent `will-change` hints behind.
 */
export function Preloader({
  runId,
  mode,
  useSimplifiedCurve,
  onStageChange,
  onComplete,
  onSkip,
  onError,
}: PreloaderProps) {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const curtainRef = useRef<HTMLDivElement | null>(null);
  const pathRef = useRef<SVGPathElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const greetings = preloaderConfig.greetings;
  const lastIndex = Math.max(0, greetings.length - 1);

  const curveDepth =
    mode === "reduced-motion-preview"
      ? 0
      : useSimplifiedCurve
        ? preloaderConfig.curve.mobileDepth
        : preloaderConfig.curve.desktopDepth;

  const initialVisibleIndex =
    mode === "curve-exit-only" || mode === "reduced-motion-preview" ? lastIndex : undefined;

  useEffect(() => {
    ensureGsapRegistered();

    const shellEl = shellRef.current;
    const curtainEl = curtainRef.current;
    const pathEl = pathRef.current;
    const stageEl = stageRef.current;
    const items = itemRefs.current.slice(0, greetings.length);

    if (!shellEl || !curtainEl || !pathEl || !stageEl || items.length === 0) {
      onError("Preloader DOM targets unavailable during initialization");
      return;
    }

    let timeline: gsap.core.Timeline | null = null;
    let ctx: gsap.Context | null = null;
    let cancelled = false;

    try {
      ctx = gsap.context(() => {
        const { timings } = preloaderConfig;
        const exitDurationSec =
          (useSimplifiedCurve ? timings.mobileCurvedExitDurationMs : timings.curvedExitDurationMs) /
          1000;

        // Baseline reset so replays always start deterministically
        gsap.set(shellEl, { opacity: 1 });
        gsap.set(curtainEl, { yPercent: 0 });
        gsap.set(stageEl, { y: 0, autoAlpha: 1 });
        pathEl.setAttribute("d", buildCurvedOverlayPath(curveDepth, "bottom"));

        // Mode 1: Reduced-motion preview — brief static greeting + opacity-only fade
        if (mode === "reduced-motion-preview") {
          items.forEach((el, idx) => {
            if (!el) return;
            gsap.set(el, {
              autoAlpha: idx === lastIndex ? 1 : 0,
              y: 0,
            });
          });

          timeline = gsap.timeline({
            onComplete: () => {
              if (!cancelled) onComplete();
            },
          });

          timeline.call(
            () => {
              if (!cancelled) onStageChange("exiting");
            },
            undefined,
            0.22
          );

          timeline.to(shellEl, {
            opacity: 0,
            duration: timings.reducedMotionFadeMs / 1000,
            ease: "power2.out",
          });
          return;
        }

        // Quick homepage exit and its matching design-system preview.
        if (mode === "curve-exit-only") {
          items.forEach((el, idx) => {
            if (!el) return;
            gsap.set(el, {
              autoAlpha: idx === lastIndex ? 1 : 0,
              y: 0,
            });
          });

          const curveProxy = { depth: curveDepth };
          const duration = timings.quickExitDurationMs / 1000;

          timeline = gsap.timeline({
            onComplete: () => {
              if (!cancelled) onComplete();
            },
          });

          timeline.call(
            () => {
              if (!cancelled) onStageChange("exiting");
            },
            undefined,
            0
          );

          timeline.to(
            stageEl,
            {
              y: -36,
              autoAlpha: 0,
              duration: duration * 0.48,
              ease: "power3.in",
            },
            0
          );

          timeline.to(
            curtainEl,
            {
              yPercent: -102,
              duration,
              ease: "power4.inOut",
            },
            0
          );

          timeline.to(
            curveProxy,
            {
              depth: 0,
              duration,
              ease: "power3.inOut",
              onUpdate: () => {
                pathEl.setAttribute("d", buildCurvedOverlayPath(curveProxy.depth, "bottom"));
              },
            },
            0
          );
          return;
        }

        // Modes 3 & 4: Full cinematic sequence OR greetings-only dev preview
        items.forEach((el) => {
          if (!el) return;
          gsap.set(el, { autoAlpha: 0, y: 0 });
        });

        timeline = gsap.timeline({
          onComplete: () => {
            if (!cancelled) onComplete();
          },
        });

        // STAGE 01 — Initial Overlay & First Greeting Entrance (0..180ms)
        const firstEl = items[0];
        if (firstEl) {
          timeline.fromTo(
            firstEl,
            { autoAlpha: 0, y: 12 },
            {
              autoAlpha: 1,
              y: 0,
              duration: timings.initialFadeInMs / 1000,
              ease: "power2.out",
            },
            0
          );
        }

        timeline.call(() => {
          if (!cancelled) onStageChange("greetings");
        });

        // STAGE 02 & 03 — Sequential Multilingual Greetings -> Final "Hello"
        let cursorSec = timings.initialFadeInMs / 1000;

        greetings.forEach((greeting, index) => {
          const itemEl = items[index];
          const prevEl = index > 0 ? items[index - 1] : null;
          const stepSec = Math.max(0.06, greeting.durationMs / 1000);

          if (index > 0 && itemEl) {
            if (prevEl) {
              timeline?.set(prevEl, { autoAlpha: 0 }, cursorSec);
            }
            // Crisp, deliberate transition with subtle upward micro-settle
            timeline?.fromTo(
              itemEl,
              { autoAlpha: 0, y: 6 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.045,
                ease: "power2.out",
              },
              cursorSec
            );
          }

          cursorSec += stepSec;
        });

        const exitStartSec = cursorSec + timings.exitLeadDelayMs / 1000;

        timeline.call(
          () => {
            if (!cancelled) onStageChange("exiting");
          },
          undefined,
          exitStartSec
        );

        if (mode === "greetings-only") {
          // Dev preview mode: inspect greetings without the spatial curved exit
          timeline.to(
            shellEl,
            {
              opacity: 0,
              duration: 0.24,
              ease: "power2.out",
            },
            exitStartSec + 0.14
          );
          return;
        }

        // STAGE 04 — SVG Curved Exit (curtain lifts + lower edge smoothly flattens)
        const curveProxy = { depth: curveDepth };

        timeline.to(
          stageEl,
          {
            y: -36,
            autoAlpha: 0,
            duration: exitDurationSec * 0.45,
            ease: "power3.in",
          },
          exitStartSec
        );

        timeline.to(
          curtainEl,
          {
            yPercent: -102,
            duration: exitDurationSec,
            ease: "power4.inOut",
          },
          exitStartSec
        );

        timeline.to(
          curveProxy,
          {
            depth: 0,
            duration: exitDurationSec,
            ease: "power3.inOut",
            onUpdate: () => {
              pathEl.setAttribute("d", buildCurvedOverlayPath(curveProxy.depth, "bottom"));
            },
          },
          exitStartSec
        );
      }, shellEl);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Preloader timeline initialization failed";
      onError(message);
    }

    return () => {
      cancelled = true;
      timeline?.kill();
      ctx?.revert();
    };
  }, [
    runId,
    mode,
    curveDepth,
    greetings,
    lastIndex,
    useSimplifiedCurve,
    onStageChange,
    onComplete,
    onError,
  ]);

  return (
    <CurvedOverlay
      shellRef={shellRef}
      curtainRef={curtainRef}
      pathRef={pathRef}
      edge="bottom"
      initialDepth={curveDepth}
      animating={mode !== "reduced-motion-preview"}
      role="region"
      ariaLabel={preloaderConfig.accessibleLabel}
    >
      <span className="sr-only">{preloaderConfig.accessibleLabel}</span>

      <button
        type="button"
        onClick={onSkip}
        className="preloader-skip-btn"
        aria-label={`${preloaderConfig.skipButtonLabel} (or press Escape)`}
      >
        {preloaderConfig.skipButtonLabel}
      </button>

      <GreetingSequence
        greetings={greetings}
        initialVisibleIndex={initialVisibleIndex}
        itemRefs={itemRefs}
        stageRef={stageRef}
      />
    </CurvedOverlay>
  );
}
