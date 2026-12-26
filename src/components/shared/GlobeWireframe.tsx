"use client";

import { useId, useMemo, type RefObject } from "react";
import {
  buildAllMeridianPaths,
  buildLatitudePaths,
  GLOBE_CENTER,
  GLOBE_LATITUDE_DEGREES,
  GLOBE_MERIDIAN_COUNT,
  GLOBE_RADIUS,
  GLOBE_VIEW_PITCH_DEG,
  GLOBE_VIEWBOX_SIZE,
} from "@/lib/animations/globe";
import { cn } from "@/lib/utils";

export interface GlobeWireframeProps {
  /** Rendered diameter in CSS pixels */
  size?: number;
  /** Wireframe stroke color */
  strokeColor?: string;
  /** Wireframe stroke width inside 100×100 coordinate space */
  strokeWidth?: number;
  /** Axial obliquity tilt in degrees (recommended: 10–20°) */
  axialTilt?: number;
  /** Viewing pitch in degrees creating curved 3D latitude parallels */
  pitchDeg?: number;
  /** Number of longitude great-circle meridians (default: 6 => 12 half-arcs) */
  meridianCount?: number;
  /** Optional refs populated for imperative zero-render GSAP ticker updates */
  frontPathsRef?: RefObject<(SVGPathElement | null)[]>;
  backPathsRef?: RefObject<(SVGPathElement | null)[]>;
  className?: string;
}

/**
 * Pure SVG orthographic 3D wireframe sphere geometry (Prompt 13 Sections 4–7).
 *
 * - Crisp vector boundary circle (`r=45`), clipped interior sphere, curved 3D latitude
 *   parallels + equator, and 6 front/back longitude great-circle paths with depth opacity.
 * - Strictly decorative (`aria-hidden="true"`, `focusable="false"`).
 * - Renders an authentic static 3D projection during SSR and under `prefers-reduced-motion`.
 */
export function GlobeWireframe({
  size = 44,
  strokeColor = "currentColor",
  strokeWidth = 2.1,
  axialTilt = 14,
  pitchDeg = GLOBE_VIEW_PITCH_DEG,
  meridianCount = GLOBE_MERIDIAN_COUNT,
  frontPathsRef,
  backPathsRef,
  className,
}: GlobeWireframeProps) {
  const clipId = useId();

  const latitudes = useMemo(() => buildLatitudePaths(GLOBE_LATITUDE_DEGREES, pitchDeg), [pitchDeg]);

  const initialMeridians = useMemo(
    () => buildAllMeridianPaths(0.35, meridianCount, pitchDeg),
    [meridianCount, pitchDeg]
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${GLOBE_VIEWBOX_SIZE} ${GLOBE_VIEWBOX_SIZE}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={cn("block shrink-0 overflow-visible", className)}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx={GLOBE_CENTER} cy={GLOBE_CENTER} r={GLOBE_RADIUS} />
        </clipPath>
      </defs>

      {/* Outer sharp spherical boundary */}
      <circle
        cx={GLOBE_CENTER}
        cy={GLOBE_CENTER}
        r={GLOBE_RADIUS}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />

      {/* Tilted polar axis group clipped seamlessly to the sphere perimeter */}
      <g clipPath={`url(#${clipId})`}>
        <g transform={`rotate(${axialTilt} ${GLOBE_CENTER} ${GLOBE_CENTER})`}>
          {/* Rear hemisphere parallels (soft depth opacity) */}
          {latitudes.map((lat, idx) => (
            <path
              key={`lat-back-${idx}`}
              d={lat.back}
              stroke={strokeColor}
              strokeWidth={strokeWidth * 0.85}
              strokeOpacity={0.22}
              strokeLinecap="round"
            />
          ))}

          {/* Rear hemisphere rotating meridians (soft depth opacity) */}
          {initialMeridians.map((meridian, idx) => (
            <path
              key={`lon-back-${idx}`}
              ref={(el) => {
                if (backPathsRef?.current) {
                  backPathsRef.current[idx] = el;
                }
              }}
              d={meridian.back}
              stroke={strokeColor}
              strokeWidth={strokeWidth * 0.85}
              strokeOpacity={0.22}
              strokeLinecap="round"
            />
          ))}

          {/* Front hemisphere latitude parallels & equatorial ring */}
          {latitudes.map((lat, idx) => (
            <path
              key={`lat-front-${idx}`}
              d={lat.front}
              stroke={strokeColor}
              strokeWidth={
                GLOBE_LATITUDE_DEGREES[idx] === 0 ? strokeWidth * 1.05 : strokeWidth * 0.92
              }
              strokeOpacity={GLOBE_LATITUDE_DEGREES[idx] === 0 ? 1 : 0.88}
              strokeLinecap="round"
            />
          ))}

          {/* Front hemisphere rotating longitude meridians */}
          {initialMeridians.map((meridian, idx) => (
            <path
              key={`lon-front-${idx}`}
              ref={(el) => {
                if (frontPathsRef?.current) {
                  frontPathsRef.current[idx] = el;
                }
              }}
              d={meridian.front}
              stroke={strokeColor}
              strokeWidth={strokeWidth * 0.95}
              strokeLinecap="round"
            />
          ))}
        </g>
      </g>
    </svg>
  );
}
