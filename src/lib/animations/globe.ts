/**
 * Mathematical orthographic 3D sphere projection helpers for the editorial wireframe globe (Prompt 13).
 *
 * Generates crisp front-facing and depth-attenuated rear-facing SVG path strings inside
 * a normalized `0..100` viewBox (`cx=50, cy=50, r=45`) with subtle viewing pitch so
 * both meridians (longitudes) and parallels (latitudes + equator) curve authentically in 3D.
 * Zero WebGL/Three.js overhead; zero per-frame allocations beyond lightweight path strings.
 */

export const GLOBE_VIEWBOX_SIZE = 100;
export const GLOBE_CENTER = 50;
export const GLOBE_RADIUS = 45;

/** Default latitude parallels (degrees): symmetric mid/high latitudes + equator */
export const GLOBE_LATITUDE_DEGREES = [-52, -26, 0, 26, 52] as const;

/** Default 6 full meridians (30° intervals => 12 evenly distributed front/back arcs) */
export const GLOBE_MERIDIAN_COUNT = 6;

/** Subtle viewing elevation pitch (degrees) so latitude parallels curve organically in 3D */
export const GLOBE_VIEW_PITCH_DEG = 14;

export interface ProjectedPathPair {
  front: string;
  back: string;
}

const DEG_TO_RAD = Math.PI / 180;

function roundCoord(value: number): string {
  return (Math.round(value * 100) / 100).toString();
}

function projectPoint(latRad: number, lonRad: number, pitchRad: number) {
  const cosLat = Math.cos(latRad);
  const sinLat = Math.sin(latRad);
  const x = cosLat * Math.sin(lonRad);
  const y = sinLat;
  const z = cosLat * Math.cos(lonRad);

  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);

  // Rotate around X-axis by viewing pitch so equator & parallels curve gently
  const yTilted = y * cosP - z * sinP;
  const zTilted = y * sinP + z * cosP;

  return {
    sx: GLOBE_CENTER + x * GLOBE_RADIUS,
    sy: GLOBE_CENTER - yTilted * GLOBE_RADIUS,
    z: zTilted,
  };
}

/**
 * Projects a single full longitude meridian (`-90°..+90°` front half + back half) at `lonRad`
 * into separate front-hemisphere (`z >= 0`) and rear-hemisphere (`z < 0`) SVG path commands.
 */
export function buildMeridianPaths(
  lonRad: number,
  pitchDeg = GLOBE_VIEW_PITCH_DEG,
  samples = 32
): ProjectedPathPair {
  const pitchRad = pitchDeg * DEG_TO_RAD;
  const frontSegments: string[] = [];
  const backSegments: string[] = [];

  // Full great circle passing through both poles (`t` from 0 to 2π)
  let inFront = false;
  let inBack = false;

  for (let i = 0; i <= samples; i++) {
    const theta = (i / samples) * Math.PI * 2;
    // Parametric meridian circle: lat oscillates while lon shifts by π on opposite half
    const latRad = Math.asin(Math.sin(theta));
    const effectiveLon = Math.cos(theta) >= 0 ? lonRad : lonRad + Math.PI;
    const pt = projectPoint(latRad, effectiveLon, pitchRad);
    const coord = `${roundCoord(pt.sx)} ${roundCoord(pt.sy)}`;

    if (pt.z >= -0.02) {
      frontSegments.push(`${inFront ? "L" : "M"}${coord}`);
      inFront = true;
    } else {
      inFront = false;
    }

    if (pt.z <= 0.02) {
      backSegments.push(`${inBack ? "L" : "M"}${coord}`);
      inBack = true;
    } else {
      inBack = false;
    }
  }

  return {
    front: frontSegments.join(" "),
    back: backSegments.join(" "),
  };
}

/**
 * Projects all latitude parallels (including the equator) once for a given viewing pitch.
 * Because parallels are rotationally symmetric around the polar axis, these paths remain
 * completely static across rotation frames (zero per-frame recomputation).
 */
export function buildLatitudePaths(
  latitudesDeg: readonly number[] = GLOBE_LATITUDE_DEGREES,
  pitchDeg = GLOBE_VIEW_PITCH_DEG,
  samples = 48
): ProjectedPathPair[] {
  const pitchRad = pitchDeg * DEG_TO_RAD;

  return latitudesDeg.map((latDeg) => {
    const latRad = latDeg * DEG_TO_RAD;
    const frontSegments: string[] = [];
    const backSegments: string[] = [];
    let inFront = false;
    let inBack = false;

    for (let i = 0; i <= samples; i++) {
      const lonRad = (i / samples) * Math.PI * 2;
      const pt = projectPoint(latRad, lonRad, pitchRad);
      const coord = `${roundCoord(pt.sx)} ${roundCoord(pt.sy)}`;

      if (pt.z >= -0.02) {
        frontSegments.push(`${inFront ? "L" : "M"}${coord}`);
        inFront = true;
      } else {
        inFront = false;
      }

      if (pt.z <= 0.02) {
        backSegments.push(`${inBack ? "L" : "M"}${coord}`);
        inBack = true;
      } else {
        inBack = false;
      }
    }

    return {
      front: frontSegments.join(" "),
      back: backSegments.join(" "),
    };
  });
}

/**
 * Computes all meridian path pairs at a given rotation phase (`phaseRad`).
 */
export function buildAllMeridianPaths(
  phaseRad: number,
  meridianCount = GLOBE_MERIDIAN_COUNT,
  pitchDeg = GLOBE_VIEW_PITCH_DEG
): ProjectedPathPair[] {
  const step = Math.PI / meridianCount;
  const results: ProjectedPathPair[] = [];

  for (let i = 0; i < meridianCount; i++) {
    results.push(buildMeridianPaths(phaseRad + i * step, pitchDeg));
  }

  return results;
}
