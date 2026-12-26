"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ICON_STROKE_WIDTH,
  RotateCcw,
} from "@/components/ui/Icons";
import { siteConfig } from "@/config/site";

interface ArtifactItem {
  readonly id: string;
  readonly tag: string;
  readonly title: string;
  readonly subtitle: string;
  readonly tone: "light" | "blue" | "charcoal" | "offwhite";
  readonly initialX: number;
  readonly initialY: number;
}

const INITIAL_ARTIFACTS: readonly ArtifactItem[] = [
  {
    id: "type-specimen",
    tag: "01 · Type",
    title: "Aa — DM Sans",
    subtitle: "Optical display tracking",
    tone: "light",
    initialX: 20,
    initialY: 22,
  },
  {
    id: "accent-token",
    tag: "02 · Token",
    title: "#455CE9",
    subtitle: "Electric Blue accent",
    tone: "blue",
    initialX: 210,
    initialY: 42,
  },
  {
    id: "coords-tile",
    tag: "03 · Origin",
    title: "28.61°N · 77.21°E",
    subtitle: siteConfig.location.display,
    tone: "charcoal",
    initialX: 52,
    initialY: 148,
  },
  {
    id: "craft-note",
    tag: "04 · Discipline",
    title: "Systems & Motion",
    subtitle: "Full-Stack · AI · WebGL",
    tone: "offwhite",
    initialX: 230,
    initialY: 162,
  },
];

interface CardPosition {
  x: number;
  y: number;
  z: number;
}

function buildInitialPositions(
  stageWidth = 520,
  stageHeight = 320,
  cardW = 196,
  cardH = 92
): Record<string, CardPosition> {
  const pad = 10;
  const maxX = Math.max(pad, stageWidth - cardW - pad);
  const maxY = Math.max(pad, stageHeight - cardH - 36);

  if (stageWidth >= 680) {
    const slots = [
      { x: Math.min(maxX, 28), y: Math.min(maxY, 26) },
      { x: Math.min(maxX, Math.round(stageWidth * 0.27)), y: Math.min(maxY, 96) },
      { x: Math.min(maxX, Math.round(stageWidth * 0.52)), y: Math.min(maxY, 34) },
      { x: Math.min(maxX, Math.round(stageWidth * 0.75)), y: Math.min(maxY, 118) },
    ];
    const map: Record<string, CardPosition> = {};
    INITIAL_ARTIFACTS.forEach((item, idx) => {
      const slot = slots[idx] ?? { x: pad, y: pad };
      map[item.id] = { x: Math.max(pad, slot.x), y: Math.max(pad, slot.y), z: idx + 1 };
    });
    return map;
  }

  if (stageWidth < 360) {
    const verticalGap = 10;
    const rowStep = Math.max(cardH + verticalGap, 98);
    const map: Record<string, CardPosition> = {};
    INITIAL_ARTIFACTS.forEach((item, idx) => {
      const y = Math.min(maxY, 12 + idx * rowStep);
      map[item.id] = { x: 12, y: Math.max(pad, y), z: idx + 1 };
    });
    return map;
  }

  const leftX = pad;
  const rightX = Math.max(pad, Math.min(maxX, stageWidth - cardW - pad));
  const topY = 14;
  const bottomY = Math.max(topY + 48, Math.min(maxY, Math.round(cardH + 28)));
  const compactSlots = [
    { x: leftX, y: topY },
    { x: rightX, y: Math.min(maxY, topY + 14) },
    { x: Math.min(maxX, leftX + 6), y: bottomY },
    { x: rightX, y: Math.min(maxY, bottomY + 10) },
  ];

  const map: Record<string, CardPosition> = {};
  INITIAL_ARTIFACTS.forEach((item, idx) => {
    const slot = compactSlots[idx] ?? { x: pad, y: pad };
    map[item.id] = { x: Math.max(pad, slot.x), y: Math.max(pad, slot.y), z: idx + 1 };
  });
  return map;
}

/**
 * Experiment 05 — Bounded Draggable Editorial Composition (Phase 8.4 Section 21).
 *
 * - Smooth Pointer Events drag strictly clamped inside the stage bounds.
 * - `touch-action: none` applies ONLY to the artifact cards themselves so page vertical
 *   scrolling around the experiment stays 100% responsive.
 * - Full keyboard operability: focus any card and nudge with Arrow keys (`16px`), press
 *   `Enter` to bring to front, or activate Reset Layout.
 */
export function DraggableComposition() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const topZRef = useRef(INITIAL_ARTIFACTS.length + 1);
  const hasInteractedRef = useRef(false);
  const hintId = useId();
  const dragRef = useRef<{
    id: string;
    pointerId: number;
    startPointerX: number;
    startPointerY: number;
    originX: number;
    originY: number;
    cardW: number;
    cardH: number;
  } | null>(null);

  const [positions, setPositions] = useState<Record<string, CardPosition>>(() =>
    buildInitialPositions()
  );
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_ARTIFACTS[0]?.id ?? "type-specimen");
  const [statusMessage, setStatusMessage] = useState("");

  const measureStageLayout = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return null;
    const firstCard = stage.querySelector<HTMLElement>(".pg-drag-card");
    const cardW = firstCard?.offsetWidth || 168;
    const cardH = firstCard?.offsetHeight || 92;
    return {
      stageWidth: stage.clientWidth,
      stageHeight: stage.clientHeight,
      cardW,
      cardH,
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const syncBounds = () => {
      const metrics = measureStageLayout();
      if (!metrics || metrics.stageWidth <= 0) return;

      if (!hasInteractedRef.current) {
        setPositions(
          buildInitialPositions(
            metrics.stageWidth,
            metrics.stageHeight,
            metrics.cardW,
            metrics.cardH
          )
        );
        return;
      }

      const maxX = Math.max(8, metrics.stageWidth - metrics.cardW - 8);
      const maxY = Math.max(8, metrics.stageHeight - metrics.cardH - 8);
      setPositions((prev) => {
        const next: Record<string, CardPosition> = {};
        let changed = false;
        for (const item of INITIAL_ARTIFACTS) {
          const cur = prev[item.id];
          if (!cur) continue;
          const cx = Math.max(8, Math.min(maxX, cur.x));
          const cy = Math.max(8, Math.min(maxY, cur.y));
          if (cx !== cur.x || cy !== cur.y) changed = true;
          next[item.id] = { ...cur, x: cx, y: cy };
        }
        return changed ? next : prev;
      });
    };

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(syncBounds);
      observer.observe(stage);
      return () => {
        observer.disconnect();
      };
    }

    const rafId = window.requestAnimationFrame(syncBounds);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [measureStageLayout]);

  const clampToStage = useCallback((x: number, y: number, cardW: number, cardH: number) => {
    const stage = stageRef.current;
    if (!stage) return { x: Math.max(0, x), y: Math.max(0, y) };
    const maxX = Math.max(8, stage.clientWidth - cardW - 8);
    const maxY = Math.max(8, stage.clientHeight - cardH - 8);
    return {
      x: Math.max(8, Math.min(maxX, Math.round(x))),
      y: Math.max(8, Math.min(maxY, Math.round(y))),
    };
  }, []);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>, id: string) => {
      const el = event.currentTarget;
      const current = positions[id];
      if (!current) return;

      el.setPointerCapture(event.pointerId);
      hasInteractedRef.current = true;
      topZRef.current += 1;
      const nextZ = topZRef.current;

      dragRef.current = {
        id,
        pointerId: event.pointerId,
        startPointerX: event.clientX,
        startPointerY: event.clientY,
        originX: current.x,
        originY: current.y,
        cardW: el.offsetWidth,
        cardH: el.offsetHeight,
      };
      setSelectedId(id);
      setDraggingId(id);
      setPositions((prev) => ({
        ...prev,
        [id]: { ...current, z: nextZ },
      }));
    },
    [positions]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      const rawX = drag.originX + (event.clientX - drag.startPointerX);
      const rawY = drag.originY + (event.clientY - drag.startPointerY);
      const clamped = clampToStage(rawX, rawY, drag.cardW, drag.cardH);

      setPositions((prev) => {
        const current = prev[drag.id];
        if (!current) return prev;
        return {
          ...prev,
          [drag.id]: { ...current, x: clamped.x, y: clamped.y },
        };
      });
    },
    [clampToStage]
  );

  const handlePointerUp = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current = null;
    setDraggingId(null);
  }, []);

  const nudgeArtifact = useCallback(
    (id: string, dx: number, dy: number, directionLabel: string) => {
      const stage = stageRef.current;
      const cardEl = stage?.querySelector<HTMLElement>(`[data-artifact-id="${id}"]`);
      const cardW = cardEl?.offsetWidth || 168;
      const cardH = cardEl?.offsetHeight || 92;
      const item = INITIAL_ARTIFACTS.find((entry) => entry.id === id);

      hasInteractedRef.current = true;
      topZRef.current += 1;
      const nextZ = topZRef.current;
      setSelectedId(id);

      setPositions((prev) => {
        const current = prev[id];
        if (!current) return prev;
        const clamped = clampToStage(current.x + dx, current.y + dy, cardW, cardH);
        return {
          ...prev,
          [id]: { x: clamped.x, y: clamped.y, z: nextZ },
        };
      });

      if (item) {
        setStatusMessage(`Moved ${item.title} ${directionLabel}.`);
      }
    },
    [clampToStage]
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>, id: string) => {
      const step = event.shiftKey ? 32 : 16;
      const current = positions[id];
      if (!current) return;

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        nudgeArtifact(id, -step, 0, "left");
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        nudgeArtifact(id, step, 0, "right");
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        nudgeArtifact(id, 0, -step, "up");
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        nudgeArtifact(id, 0, step, "down");
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        topZRef.current += 1;
        const nextZ = topZRef.current;
        setSelectedId(id);
        setPositions((prev) => ({ ...prev, [id]: { ...current, z: nextZ } }));
        const item = INITIAL_ARTIFACTS.find((entry) => entry.id === id);
        if (item) setStatusMessage(`Selected ${item.title} and brought to front.`);
      }
    },
    [nudgeArtifact, positions]
  );

  const handleReset = useCallback(() => {
    hasInteractedRef.current = false;
    topZRef.current = INITIAL_ARTIFACTS.length + 1;
    const metrics = measureStageLayout();
    setPositions(
      metrics
        ? buildInitialPositions(
            metrics.stageWidth,
            metrics.stageHeight,
            metrics.cardW,
            metrics.cardH
          )
        : buildInitialPositions()
    );
    setDraggingId(null);
    setStatusMessage("Canvas layout reset.");
  }, [measureStageLayout]);

  const selectedArtifact =
    INITIAL_ARTIFACTS.find((item) => item.id === selectedId) ?? INITIAL_ARTIFACTS[0]!;

  return (
    <div data-experiment-stage="draggable-composition" className="pg-exp-body">
      <div
        ref={stageRef}
        role="region"
        className="pg-drag-stage"
        aria-label="Bounded draggable editorial composition"
      >
        {INITIAL_ARTIFACTS.map((item) => {
          const pos = positions[item.id] ?? { x: item.initialX, y: item.initialY, z: 1 };
          const isDragging = draggingId === item.id;
          const isSelected = selectedId === item.id;
          return (
            <div
              key={item.id}
              data-artifact-id={item.id}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              aria-describedby={hintId}
              data-cursor="drag"
              data-tone={item.tone}
              data-selected={isSelected ? "true" : "false"}
              data-dragging={isDragging ? "true" : "false"}
              onFocus={() => setSelectedId(item.id)}
              onPointerDown={(e) => handlePointerDown(e, item.id)}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onKeyDown={(e) => handleKeyDown(e, item.id)}
              className="pg-drag-card"
              style={{
                transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
                zIndex: pos.z,
              }}
            >
              <span className="pg-drag-tag">{item.tag}</span>
              <span className="pg-drag-title">{item.title}</span>
              <span className="pg-drag-sub">{item.subtitle}</span>
            </div>
          );
        })}

        <span className="pg-stage-hint" aria-hidden="true">
          Drag, tap + move buttons, or Arrow keys
        </span>
      </div>

      {/* WCAG 2.2 SC 2.5.7 single-pointer non-drag repositioning controls */}
      <div className="pg-controls-row">
        <div
          className="pg-nudge-bar"
          role="group"
          aria-label={`Reposition ${selectedArtifact.title} without dragging`}
        >
          <span className="pg-nudge-target" aria-hidden="true">
            Move {selectedArtifact.tag}:
          </span>
          <div className="pg-btn-pair">
            <button
              type="button"
              onClick={() => nudgeArtifact(selectedArtifact.id, -24, 0, "left")}
              aria-label={`Move ${selectedArtifact.title} left`}
              className="pg-icon-reset"
            >
              <ArrowLeft
                className="h-3.5 w-3.5"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => nudgeArtifact(selectedArtifact.id, 0, -24, "up")}
              aria-label={`Move ${selectedArtifact.title} up`}
              className="pg-icon-reset"
            >
              <ArrowUp className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => nudgeArtifact(selectedArtifact.id, 0, 24, "down")}
              aria-label={`Move ${selectedArtifact.title} down`}
              className="pg-icon-reset"
            >
              <ArrowDown
                className="h-3.5 w-3.5"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => nudgeArtifact(selectedArtifact.id, 24, 0, "right")}
              aria-label={`Move ${selectedArtifact.title} right`}
              className="pg-icon-reset"
            >
              <ArrowRight
                className="h-3.5 w-3.5"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <button type="button" onClick={handleReset} className="pg-action-btn">
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          <span>Reset layout</span>
        </button>
      </div>

      <p id={hintId} className="pg-inline-note">
        Bounded spatial canvas · drag cards, use single-tap direction controls, or focus + Arrow
        keys
      </p>

      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {statusMessage}
      </span>
    </div>
  );
}
