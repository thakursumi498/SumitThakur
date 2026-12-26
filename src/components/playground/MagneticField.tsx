"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ICON_STROKE_WIDTH, RotateCcw } from "@/components/ui/Icons";

const COLS = 6;
const ROWS = 4;
const NODE_COUNT = COLS * ROWS;

/**
 * Experiment 01 — Lightweight 24-node Interactive Magnetic Field (Phase 8.4 Section 17).
 *
 * - Smooth spring-damped attraction/repulsion isolated completely from global CursorProvider.
 * - Pauses `rAF` automatically when offscreen (`IntersectionObserver`), tab hidden, or resting.
 * - Provides keyboard `"Pulse"` impulse & static aligned fallback under reduced motion.
 */
export function MagneticField() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const modeRef = useRef<"attract" | "repel">("attract");
  const radiusRef = useRef(130);
  const pulseRef = useRef(0);
  const isVisibleRef = useRef(true);
  const wakeRef = useRef<(() => void) | null>(null);

  const [mode, setMode] = useState<"attract" | "repel">("attract");
  const [radius, setRadius] = useState(130);
  const { isReducedMotion } = useAnimationContext();

  useEffect(() => {
    modeRef.current = mode;
    wakeRef.current?.();
  }, [mode]);

  useEffect(() => {
    radiusRef.current = radius;
    wakeRef.current?.();
  }, [radius]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || isReducedMotion) return;

    const offsets = Array.from({ length: NODE_COUNT }, () => ({ x: 0, y: 0, scale: 1 }));
    let rafId: number | null = null;
    let disposed = false;

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisibleRef.current = entries.some((e) => e.isIntersecting);
              if (!isVisibleRef.current && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
              }
            },
            { threshold: 0.05 }
          )
        : null;
    observer?.observe(stage);

    const step = () => {
      rafId = null;
      if (disposed || !isVisibleRef.current || document.hidden) return;

      const rect = stage.getBoundingClientRect();
      const cellW = rect.width / (COLS + 1);
      const cellH = rect.height / (ROWS + 1);
      const p = pointerRef.current;
      const influenceRadius = radiusRef.current;
      const sign = modeRef.current === "attract" ? 1 : -1;

      if (pulseRef.current > 0.01) {
        pulseRef.current *= 0.91;
      } else {
        pulseRef.current = 0;
      }

      let maxMotion = 0;

      for (let i = 0; i < NODE_COUNT; i += 1) {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        const homeX = cellW * (col + 1);
        const homeY = cellH * (row + 1);

        let targetX = 0;
        let targetY = 0;
        let targetScale = 1;

        if (p.active) {
          const dx = p.x - homeX;
          const dy = p.y - homeY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < influenceRadius) {
            const strength = Math.pow(1 - dist / influenceRadius, 1.6);
            const pull = Math.min(22, strength * 24) * sign;
            targetX = (dx / dist) * pull;
            targetY = (dy / dist) * pull;
            targetScale = 1 + strength * 0.42;
          }
        } else if (pulseRef.current > 0) {
          const centerX = rect.width / 2;
          const centerY = rect.height / 2;
          const dx = homeX - centerX;
          const dy = homeY - centerY;
          const dist = Math.max(1, Math.hypot(dx, dy));
          const wave = Math.sin(dist * 0.045 - pulseRef.current * 4.5) * 14 * pulseRef.current;
          targetX = (dx / dist) * wave;
          targetY = (dy / dist) * wave;
          targetScale = 1 + 0.25 * pulseRef.current;
        }

        const state = offsets[i]!;
        state.x += (targetX - state.x) * 0.16;
        state.y += (targetY - state.y) * 0.16;
        state.scale += (targetScale - state.scale) * 0.16;

        maxMotion = Math.max(
          maxMotion,
          Math.abs(targetX - state.x),
          Math.abs(targetY - state.y),
          Math.abs(state.x),
          Math.abs(state.y),
          pulseRef.current
        );

        const el = nodeRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0) scale(${state.scale.toFixed(3)})`;
        }
      }

      if (p.active || maxMotion > 0.15) {
        rafId = requestAnimationFrame(step);
      } else {
        for (let i = 0; i < NODE_COUNT; i += 1) {
          const el = nodeRefs.current[i];
          if (el) el.style.transform = "translate3d(0px, 0px, 0) scale(1)";
        }
      }
    };

    const wake = () => {
      if (disposed || rafId !== null || !isVisibleRef.current || document.hidden) return;
      rafId = requestAnimationFrame(step);
    };
    wakeRef.current = wake;

    return () => {
      disposed = true;
      wakeRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [isReducedMotion]);

  const handlePointerMove = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerRef.current.x = event.clientX - rect.left;
    pointerRef.current.y = event.clientY - rect.top;
    pointerRef.current.active = true;
    wakeRef.current?.();
  }, []);

  const handlePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    wakeRef.current?.();
  }, []);

  const triggerPulse = useCallback(() => {
    if (isReducedMotion) return;
    pulseRef.current = 1;
    wakeRef.current?.();
  }, [isReducedMotion]);

  const handleReset = useCallback(() => {
    setMode("attract");
    setRadius(130);
    pointerRef.current.active = false;
    pulseRef.current = 0;
    wakeRef.current?.();
  }, []);

  return (
    <div data-experiment-stage="magnetic-field" className="pg-exp-body">
      <div
        ref={stageRef}
        role="region"
        data-cursor="hidden"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="pg-magnetic-stage"
        aria-label="Magnetic field interactive lattice"
      >
        <div className="pg-magnetic-grid" aria-hidden="true">
          {Array.from({ length: NODE_COUNT }).map((_, index) => (
            <span
              key={index}
              ref={(node) => {
                nodeRefs.current[index] = node;
              }}
              className="pg-magnetic-node"
            />
          ))}
        </div>
        <span className="pg-stage-hint" aria-hidden="true">
          {isReducedMotion ? "Static lattice (Reduced motion)" : "Move pointer or trigger pulse"}
        </span>
      </div>

      <div className="pg-controls-row">
        <div className="pg-segmented" role="group" aria-label="Field polarity">
          <button
            type="button"
            aria-pressed={mode === "attract"}
            onClick={() => setMode("attract")}
            className="pg-seg-btn"
          >
            Attract
          </button>
          <button
            type="button"
            aria-pressed={mode === "repel"}
            onClick={() => setMode("repel")}
            className="pg-seg-btn"
          >
            Repel
          </button>
        </div>

        <label className="pg-slider-label">
          <span>Radius ({radius}px)</span>
          <input
            type="range"
            min={70}
            max={180}
            step={5}
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="pg-slider"
          />
        </label>

        <div className="pg-btn-pair">
          <button
            type="button"
            onClick={triggerPulse}
            disabled={isReducedMotion}
            className="pg-action-btn"
          >
            Pulse wave
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset magnetic field settings"
            className="pg-icon-reset"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
