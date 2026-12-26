"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { ecosystemConfig, ecosystemMotionConfig } from "@/config/ecosystem";
import { addTrackedTickerCallback, ensureGsapRegistered, gsap } from "@/lib/animations";
import { resolveActivePauseReasons, shouldOrbitRun } from "@/lib/technologies/graphSelectors";
import {
  computeClusterLayout,
  computeConnectionPath,
  computeOrbitLayout,
  computeOrbitNodePosition,
} from "@/lib/visualization";
import type {
  NodePosition2D,
  PublishedTechnologyRelationship,
  StageDimensions,
  TechnologyGraphNode,
} from "@/types/ecosystem";
import { TechnologyIcon } from "../TechnologyIcon";
import { EcosystemCenterNode } from "./EcosystemCenterNode";

export interface TechnologySpatialCanvasProps {
  mode: "orbit" | "connections";
  nodes: readonly TechnologyGraphNode[];
  relationships: readonly PublishedTechnologyRelationship[];
  selectedTechnologyId: string | null;
  connectedIds: ReadonlySet<string>;
  highlightedNodeIds: ReadonlySet<string>;
  focusCenterLabel?: string | null;
  focusCenterEyebrow?: string | null;
  hasActiveFocus: boolean;
  isPausedByUser: boolean;
  isModalOpen?: boolean;
  disableMotion?: boolean;
  onSelectTechnology: (technologyId: string) => void;
  onResetFocus: () => void;
}

const DEFAULT_STAGE: StageDimensions = { width: 820, height: 600 };

/**
 * Interactive HTML + Single-SVG Spatial Ecosystem Stage (Prompt 27 Sections 17–41, 78–84).
 *
 * Architecture highlights:
 * - Zero per-frame React state updates: orbital coordinates and SVG `<path d>` updates
 *   write directly to cached DOM element refs via one callback registered on the single
 *   global GSAP ticker (`addTrackedTickerCallback`).
 * - Upright technology icons & labels via direct `(x, y)` `translate3d` positioning.
 * - Explicit multi-reason pause architecture (`resolveActivePauseReasons`): user pause,
 *   pointer hover (fine pointer only), keyboard focus, active selection, offscreen,
 *   hidden tab, navigation drawer open, modal open, route transition, reduced motion,
 *   and mode switching.
 * - Smooth interpolated GSAP `Orbit <-> Connections` transition cancelling prior tweens
 *   immediately on rapid switches.
 * - One-shot Electric Blue `#455CE9` animated pulse beam (`AnimatedTechnologyBeam`, up to
 *   2 active verified connections per selection; works at any angle; disabled under
 *   reduced motion).
 */
export function TechnologySpatialCanvas({
  mode,
  nodes,
  relationships,
  selectedTechnologyId,
  connectedIds,
  highlightedNodeIds,
  focusCenterLabel,
  focusCenterEyebrow,
  hasActiveFocus,
  isPausedByUser,
  isModalOpen = false,
  disableMotion = false,
  onSelectTechnology,
  onResetFocus,
}: TechnologySpatialCanvasProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const nodeWrapperRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const edgePathRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const beamPathRefs = useRef<Map<string, SVGPathElement>>(new Map());
  const liveCoordsRef = useRef<Map<string, NodePosition2D>>(new Map());
  const elapsedOrbitSecRef = useRef(0);
  const transitionTweenRef = useRef<gsap.core.Tween | null>(null);
  const prevModeRef = useRef<"orbit" | "connections">(mode);

  const [stageDims, setStageDims] = useState<StageDimensions>(DEFAULT_STAGE);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const [isOffscreen, setIsOffscreen] = useState(false);
  const [isDocumentHidden, setIsDocumentHidden] = useState(false);
  const [isModeSwitching, setIsModeSwitching] = useState(false);

  const { isReducedMotion, motionProfile, capabilities } = useAnimationContext();
  const { isOpen: isNavigationOpen } = useNavigationContext();
  const { isTransitioning: isRouteTransitioning } = usePageTransition();

  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  // Responsive stage dimensions via one ResizeObserver (batched via RAF)
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;

    let rafId: number | null = null;
    const measure = () => {
      rafId = null;
      const rect = el.getBoundingClientRect();
      if (rect.width >= 240 && rect.height >= 240) {
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        setStageDims((prev) =>
          Math.abs(prev.width - nextW) >= 2 || Math.abs(prev.height - nextH) >= 2
            ? { width: nextW, height: nextH }
            : prev
        );
      }
    };

    rafId = window.requestAnimationFrame(measure);
    const observer = new ResizeObserver(() => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    });
    observer.observe(el);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, []);

  // Offscreen auto-pause via one IntersectionObserver
  useEffect(() => {
    const el = stageRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsOffscreen(!entry.isIntersecting);
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hidden-tab pause via visibilitychange
  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisChange = () => {
      setIsDocumentHidden(document.visibilityState === "hidden");
    };
    document.addEventListener("visibilitychange", onVisChange);
    return () => document.removeEventListener("visibilitychange", onVisChange);
  }, []);

  // Deterministic Orbit and Cluster layouts
  const orbitLayout = useMemo(
    () =>
      computeOrbitLayout(nodes, stageDims, {
        centerRadiusPx: stageDims.width < 560 ? 42 : 56,
      }),
    [nodes, stageDims]
  );

  const clusterLayout = useMemo(
    () =>
      computeClusterLayout(nodes, stageDims, {
        nodeRadiusPx: stageDims.width < 560 ? 24 : 28,
        centerExclusionRadius: stageDims.width < 560 ? 44 : 60,
      }),
    [nodes, stageDims]
  );

  // Prioritized visible edges (capped at maximumVisibleConnections: 32)
  const activeAnchorId = selectedTechnologyId ?? hoveredNodeId;
  const visibleEdges = useMemo(() => {
    const sorted = [...relationships].sort((a, b) => {
      const aActive =
        activeAnchorId && (a.sourceId === activeAnchorId || a.targetId === activeAnchorId) ? 0 : 1;
      const bActive =
        activeAnchorId && (b.sourceId === activeAnchorId || b.targetId === activeAnchorId) ? 0 : 1;
      if (aActive !== bActive) return aActive - bActive;
      return a.displayPriority - b.displayPriority;
    });
    return sorted.slice(0, ecosystemConfig.maximumVisibleConnections);
  }, [relationships, activeAnchorId]);

  // One-shot animated data beams (up to 2 verified edges on explicit selection)
  const beamEdges = useMemo(() => {
    if (
      !selectedTechnologyId ||
      effectiveReduced ||
      !ecosystemConfig.connections.animatedBeamEnabled
    ) {
      return [];
    }
    return visibleEdges
      .filter(
        (edge) => edge.sourceId === selectedTechnologyId || edge.targetId === selectedTechnologyId
      )
      .slice(0, ecosystemConfig.connections.maximumActiveBeams);
  }, [selectedTechnologyId, visibleEdges, effectiveReduced]);

  const pauseReasons = useMemo(
    () =>
      resolveActivePauseReasons({
        pausedByUser: isPausedByUser,
        isHovered: hoveredNodeId !== null || isStageHovered,
        isFocused: focusedNodeId !== null,
        hasSelection: selectedTechnologyId !== null || hasActiveFocus,
        isOffscreen,
        isDocumentHidden,
        isNavigationOpen,
        isModalOpen,
        isRouteTransitioning,
        isReducedMotion: effectiveReduced,
        isModeSwitching,
        viewMode: mode,
      }),
    [
      isPausedByUser,
      hoveredNodeId,
      isStageHovered,
      focusedNodeId,
      selectedTechnologyId,
      hasActiveFocus,
      isOffscreen,
      isDocumentHidden,
      isNavigationOpen,
      isModalOpen,
      isRouteTransitioning,
      effectiveReduced,
      isModeSwitching,
      mode,
    ]
  );

  const canOrbitRun = shouldOrbitRun(pauseReasons);
  const canOrbitRunRef = useRef(canOrbitRun);

  useEffect(() => {
    canOrbitRunRef.current = canOrbitRun;
  }, [canOrbitRun]);

  // Initial target positions map (purely derived for initial SSR/render placement)
  const targetCoordsMap = useMemo(() => {
    const map = new Map<string, NodePosition2D>();
    if (mode === "orbit") {
      for (const p of orbitLayout.placements) {
        map.set(p.id, { id: p.id, x: p.x, y: p.y, radius: p.radius });
      }
    } else {
      for (const p of clusterLayout.placements) {
        map.set(p.id, { id: p.id, x: p.x, y: p.y, radius: p.radius });
      }
    }
    return map;
  }, [mode, orbitLayout.placements, clusterLayout.placements]);

  // Helper writing coords directly to DOM nodes & SVG connection paths (0 React renders)
  const applyCoordsToDom = useMemo(
    () => (coords: Map<string, NodePosition2D>) => {
      coords.forEach((pt, id) => {
        const el = nodeWrapperRefs.current.get(id);
        if (el) {
          el.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0)`;
        }
      });

      for (const edge of visibleEdges) {
        const src = coords.get(edge.sourceId);
        const dst = coords.get(edge.targetId);
        if (!src || !dst) continue;
        const geom = computeConnectionPath({
          id: edge.id,
          source: src,
          target: dst,
          maxCurvaturePx: ecosystemConfig.connections.maxCurvaturePx,
        });
        const pathEl = edgePathRefs.current.get(edge.id);
        if (pathEl) {
          pathEl.setAttribute("d", geom.d);
        }
        const beamEl = beamPathRefs.current.get(edge.id);
        if (beamEl) {
          beamEl.setAttribute("d", geom.d);
        }
      }
    },
    [visibleEdges]
  );

  // Synchronize node/edge positions on layout change OR animate Orbit <-> Connections smoothly
  useEffect(() => {
    const targetMap = new Map<string, NodePosition2D>();
    if (mode === "orbit") {
      const elapsed = elapsedOrbitSecRef.current;
      for (const p of orbitLayout.placements) {
        const pos = computeOrbitNodePosition({
          centerX: orbitLayout.centerX,
          centerY: orbitLayout.centerY,
          radiusX: p.radiusX,
          radiusY: p.radiusY,
          angleRad: p.initialAngleRad + p.angularVelocityRadPerSec * elapsed,
        });
        targetMap.set(p.id, { id: p.id, x: pos.x, y: pos.y, radius: p.radius });
      }
    } else {
      for (const p of clusterLayout.placements) {
        targetMap.set(p.id, { id: p.id, x: p.x, y: p.y, radius: p.radius });
      }
    }

    const modeChanged = prevModeRef.current !== mode;
    prevModeRef.current = mode;

    // Cancel any in-flight mode transition tween so latest interaction always wins
    if (transitionTweenRef.current) {
      transitionTweenRef.current.kill();
      transitionTweenRef.current = null;
    }

    if (modeChanged && !effectiveReduced && liveCoordsRef.current.size > 0) {
      ensureGsapRegistered();
      const startSnapshot = new Map<string, NodePosition2D>(liveCoordsRef.current);
      const progress = { t: 0 };

      const rafStart = window.requestAnimationFrame(() => setIsModeSwitching(true));
      transitionTweenRef.current = gsap.to(progress, {
        t: 1,
        duration: ecosystemMotionConfig.viewTransitionDuration,
        ease: "power3.inOut",
        onUpdate: () => {
          const interp = new Map<string, NodePosition2D>();
          targetMap.forEach((dst, id) => {
            const src = startSnapshot.get(id) ?? dst;
            interp.set(id, {
              id,
              x: Number((src.x + (dst.x - src.x) * progress.t).toFixed(2)),
              y: Number((src.y + (dst.y - src.y) * progress.t).toFixed(2)),
              radius: dst.radius,
            });
          });
          liveCoordsRef.current = interp;
          applyCoordsToDom(interp);
        },
        onComplete: () => {
          liveCoordsRef.current = targetMap;
          applyCoordsToDom(targetMap);
          transitionTweenRef.current = null;
          setIsModeSwitching(false);
        },
      });

      return () => {
        window.cancelAnimationFrame(rafStart);
        transitionTweenRef.current?.kill();
        transitionTweenRef.current = null;
      };
    }

    liveCoordsRef.current = targetMap;
    applyCoordsToDom(targetMap);
    return undefined;
  }, [mode, orbitLayout, clusterLayout, effectiveReduced, applyCoordsToDom]);

  // Single global GSAP ticker subscription for continuous upright orbital motion
  useEffect(() => {
    if (mode !== "orbit" || effectiveReduced || orbitLayout.placements.length === 0) {
      return undefined;
    }

    const unsubscribe = addTrackedTickerCallback((_time, deltaMs) => {
      if (!canOrbitRunRef.current) return;
      const dtSec = Math.min(deltaMs, 48) / 1000;
      elapsedOrbitSecRef.current += dtSec;
      const elapsed = elapsedOrbitSecRef.current;

      const updated = new Map<string, NodePosition2D>();
      for (const p of orbitLayout.placements) {
        const pos = computeOrbitNodePosition({
          centerX: orbitLayout.centerX,
          centerY: orbitLayout.centerY,
          radiusX: p.radiusX,
          radiusY: p.radiusY,
          angleRad: p.initialAngleRad + p.angularVelocityRadPerSec * elapsed,
        });
        updated.set(p.id, { id: p.id, x: pos.x, y: pos.y, radius: p.radius });
      }
      liveCoordsRef.current = updated;
      applyCoordsToDom(updated);
    });

    return () => {
      unsubscribe();
    };
  }, [mode, effectiveReduced, orbitLayout, applyCoordsToDom]);

  // One-shot AnimatedTechnologyBeam pulse on selected verified edges (up to 2 beams)
  useEffect(() => {
    if (effectiveReduced || beamEdges.length === 0) return;

    ensureGsapRegistered();
    const tweens: gsap.core.Tween[] = [];

    beamEdges.forEach((edge, idx) => {
      const beamEl = beamPathRefs.current.get(edge.id);
      if (!beamEl) return;
      const length = Math.max(beamEl.getTotalLength(), 60);
      const pulseLen = Math.min(54, Math.max(24, length * 0.24));

      gsap.set(beamEl, {
        strokeDasharray: `${pulseLen} ${length + pulseLen}`,
        strokeDashoffset: length + pulseLen,
        opacity: 0.95,
      });

      const tween = gsap.to(beamEl, {
        strokeDashoffset: -pulseLen,
        duration: ecosystemMotionConfig.beamDuration,
        delay: idx * 0.18,
        ease: "power2.inOut",
        onComplete: () => {
          gsap.set(beamEl, { opacity: 0 });
        },
      });
      tweens.push(tween);
    });

    return () => {
      tweens.forEach((tw) => tw.kill());
    };
  }, [beamEdges, effectiveReduced, mode]);

  // Initial static SVG geometry for SSR / first paint
  const initialEdgeGeoms = useMemo(
    () =>
      visibleEdges
        .map((edge) => {
          const src = targetCoordsMap.get(edge.sourceId);
          const dst = targetCoordsMap.get(edge.targetId);
          if (!src || !dst) return null;
          return {
            edge,
            geom: computeConnectionPath({
              id: edge.id,
              source: src,
              target: dst,
              maxCurvaturePx: ecosystemConfig.connections.maxCurvaturePx,
            }),
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null),
    [visibleEdges, targetCoordsMap]
  );

  // Hover-aware active neighbor set (hover highlights without changing persistent selection)
  const activeConnectedSet = useMemo(() => {
    if (selectedTechnologyId) return connectedIds;
    if (!hoveredNodeId) return new Set<string>();
    const hoverNeighbors = new Set<string>();
    for (const edge of visibleEdges) {
      if (edge.sourceId === hoveredNodeId) hoverNeighbors.add(edge.targetId);
      else if (edge.targetId === hoveredNodeId) hoverNeighbors.add(edge.sourceId);
    }
    return hoverNeighbors;
  }, [selectedTechnologyId, connectedIds, hoveredNodeId, visibleEdges]);

  const hasAnyEmphasis =
    selectedTechnologyId !== null || hoveredNodeId !== null || highlightedNodeIds.size > 0;

  return (
    <div className="eco-stage-shell">
      <div
        ref={stageRef}
        data-ecosystem-stage=""
        data-ecosystem-mode={mode}
        data-orbit-running={canOrbitRun ? "true" : "false"}
        data-pause-reasons={pauseReasons.join(",")}
        className="eco-stage"
        onMouseEnter={() => {
          if (capabilities.hasFinePointer && !capabilities.isTouchDevice) {
            setIsStageHovered(true);
          }
        }}
        onMouseLeave={() => {
          setIsStageHovered(false);
          setHoveredNodeId(null);
        }}
      >
        {/* Unified Single-SVG Layer: Orbital Hairline Rings + Verified Connection Paths + Beams */}
        <svg
          aria-hidden="true"
          focusable="false"
          viewBox={`0 0 ${stageDims.width} ${stageDims.height}`}
          className="eco-svg-layer"
        >
          {/* Concentric Orbital Hairline Rings (Orbit Mode) */}
          {mode === "orbit" ? (
            <g className="eco-orbit-rings">
              {orbitLayout.rings.map((ring) => (
                <ellipse
                  key={ring.id}
                  cx={orbitLayout.centerX}
                  cy={orbitLayout.centerY}
                  rx={ring.radiusX}
                  ry={ring.radiusY}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth={1}
                  strokeDasharray={ring.index === 2 ? "4 6" : undefined}
                />
              ))}
            </g>
          ) : null}

          {/* Verified Connection Paths */}
          <g className="eco-connections-group">
            {initialEdgeGeoms.map(({ edge, geom }) => {
              const isDirectToAnchor =
                activeAnchorId !== null &&
                (edge.sourceId === activeAnchorId || edge.targetId === activeAnchorId);
              const isFocusEdge =
                highlightedNodeIds.size > 0 &&
                highlightedNodeIds.has(edge.sourceId) &&
                highlightedNodeIds.has(edge.targetId);
              const isActive = isDirectToAnchor || isFocusEdge;
              const isQuieted = hasAnyEmphasis && !isActive;

              return (
                <path
                  key={edge.id}
                  ref={(el) => {
                    if (el) edgePathRefs.current.set(edge.id, el);
                    else edgePathRefs.current.delete(edge.id);
                  }}
                  d={geom.d}
                  fill="none"
                  data-edge-active={isActive ? "true" : "false"}
                  className={
                    isActive
                      ? "eco-edge-path eco-edge-path--active"
                      : isQuieted
                        ? "eco-edge-path eco-edge-path--quiet"
                        : "eco-edge-path"
                  }
                />
              );
            })}
          </g>

          {/* One-Shot Electric Blue AnimatedTechnologyBeam Highlights (max 2 on selection) */}
          {beamEdges.length > 0 ? (
            <g className="eco-beams-group">
              {beamEdges.map((edge) => {
                const initial = initialEdgeGeoms.find((g) => g.edge.id === edge.id);
                if (!initial) return null;
                return (
                  <path
                    key={`beam-${edge.id}`}
                    ref={(el) => {
                      if (el) beamPathRefs.current.set(edge.id, el);
                      else beamPathRefs.current.delete(edge.id);
                    }}
                    d={initial.geom.d}
                    fill="none"
                    className="eco-beam-path"
                    data-ecosystem-beam={edge.id}
                  />
                );
              })}
            </g>
          ) : null}
        </svg>

        {/* Category Cluster Labels (Connections Mode Only) */}
        {mode === "connections" ? (
          <div className="eco-cluster-labels" aria-hidden="true">
            {clusterLayout.anchors.map((anchor) => (
              <span
                key={anchor.categoryId}
                className="eco-cluster-label"
                style={{
                  transform: `translate3d(${anchor.labelX}px, ${anchor.labelY}px, 0) translate(-50%, -50%)`,
                }}
              >
                <span>{anchor.shortLabel}</span>
                <span className="eco-cluster-count">{anchor.count}</span>
              </span>
            ))}
          </div>
        ) : null}

        {/* Central Engineering Identity Node */}
        <div
          className="eco-center-anchor"
          style={{
            transform: `translate3d(${stageDims.width / 2}px, ${stageDims.height / 2}px, 0)`,
          }}
        >
          <EcosystemCenterNode
            focusLabel={focusCenterLabel}
            focusEyebrow={focusCenterEyebrow}
            hasActiveFocus={hasActiveFocus}
            onResetFocus={onResetFocus}
          />
        </div>

        {/* Interactive Upright HTML Technology Nodes */}
        <div className="eco-nodes-layer">
          {nodes.map((node) => {
            const initialPt = targetCoordsMap.get(node.id) ?? {
              id: node.id,
              x: stageDims.width / 2,
              y: stageDims.height / 2,
              radius: 28,
            };

            const isSelected = selectedTechnologyId === node.id;
            const isConnected = !isSelected && activeConnectedSet.has(node.id);
            const isHighlighted = !isSelected && highlightedNodeIds.has(node.id);
            const isDeemphasized =
              hasAnyEmphasis &&
              !isSelected &&
              !isConnected &&
              !isHighlighted &&
              hoveredNodeId !== node.id;

            const visualState = isSelected
              ? "selected"
              : isConnected || isHighlighted
                ? "connected"
                : isDeemphasized
                  ? "dimmed"
                  : "default";

            return (
              <div
                key={node.id}
                ref={(el) => {
                  if (el) nodeWrapperRefs.current.set(node.id, el);
                  else nodeWrapperRefs.current.delete(node.id);
                }}
                className="eco-node-anchor"
                style={{
                  transform: `translate3d(${initialPt.x}px, ${initialPt.y}px, 0)`,
                }}
              >
                <button
                  type="button"
                  aria-pressed={isSelected}
                  data-ecosystem-node={node.slug}
                  data-node-state={visualState}
                  data-featured={node.featured ? "true" : "false"}
                  className="eco-node-btn"
                  onClick={() => onSelectTechnology(node.id)}
                  onMouseEnter={() => {
                    if (capabilities.hasFinePointer && !capabilities.isTouchDevice) {
                      setHoveredNodeId(node.id);
                    }
                  }}
                  onMouseLeave={() => {
                    if (hoveredNodeId === node.id) setHoveredNodeId(null);
                  }}
                  onFocus={() => setFocusedNodeId(node.id)}
                  onBlur={() => {
                    if (focusedNodeId === node.id) setFocusedNodeId(null);
                  }}
                >
                  <span className="eco-node-disc">
                    <TechnologyIcon
                      icon={node.icon}
                      brandColor={node.brandColor}
                      size="sm"
                      colorMode={
                        isSelected || isConnected || isHighlighted ? "brand" : "monochrome"
                      }
                      surface="dark"
                    />
                  </span>
                  <span className="eco-node-label">{node.label}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Compact Truthful Relationship Legend */}
      <div className="eco-legend" data-ecosystem-legend="">
        <span className="eco-legend-item">
          <span className="eco-legend-swatch eco-legend-swatch--selected" aria-hidden="true" />
          <span>Selected node</span>
        </span>
        <span className="eco-legend-item">
          <span className="eco-legend-swatch eco-legend-swatch--connected" aria-hidden="true" />
          <span>Direct connection</span>
        </span>
        {visibleEdges.length > 0 ? (
          <span className="eco-legend-item">
            <span className="eco-legend-line" aria-hidden="true" />
            <span>Verified relationship</span>
          </span>
        ) : null}
        {mode === "orbit" ? (
          <span className="eco-legend-item">
            <span className="eco-legend-ring" aria-hidden="true" />
            <span>Rings: Core · Supporting · Tools</span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
