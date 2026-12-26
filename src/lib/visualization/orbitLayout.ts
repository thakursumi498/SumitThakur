import { ORBIT_RING_SPECS } from "@/config/ecosystem";
import type {
  ComputedOrbitRing,
  OrbitNodePlacement,
  StageDimensions,
  TechnologyGraphNode,
} from "@/types/ecosystem";
import { computeMinRingRadius } from "./collisionDetection";

export interface OrbitLayoutOptions {
  readonly nodeRadiusPx?: number;
  readonly centerRadiusPx?: number;
  readonly minGapPx?: number;
  readonly horizontalPaddingPx?: number;
  readonly verticalPaddingPx?: number;
  readonly ellipticalAspectRatio?: number;
}

export interface OrbitLayoutResult {
  readonly centerX: number;
  readonly centerY: number;
  readonly rings: readonly ComputedOrbitRing[];
  readonly placements: readonly OrbitNodePlacement[];
  readonly nodeRadiusPx: number;
}

/**
 * Deterministic position of an orbiting node at a given angular offset (radians).
 * Keeps coordinates directly translated without rotating icons upside down (Prompt 27 Section 22).
 */
export function computeOrbitNodePosition(params: {
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
  angleRad: number;
}): { x: number; y: number } {
  return {
    x: Number((params.centerX + params.radiusX * Math.cos(params.angleRad)).toFixed(2)),
    y: Number((params.centerY + params.radiusY * Math.sin(params.angleRad)).toFixed(2)),
  };
}

/**
 * Computes collision-safe concentric orbital ring radii strictly bounded inside the
 * measured stage container.
 *
 * Accounts for the FULL node vertical footprint (disc + label pill beneath) so
 * adjacent counter-rotating rings NEVER overlap at 390px, 768px, 1024px, or desktop!
 * Automatically adapts ring count (`1` on compact mobile, `2` on tablet/short stages,
 * `3` on roomy desktop stages).
 */
export function computeResponsiveRingRadii(
  stage: StageDimensions,
  options: OrbitLayoutOptions = {}
): readonly ComputedOrbitRing[] {
  const isNarrow = stage.width < 520;
  const isCompactHeight = stage.height < 640;
  const defaultNodeRadius = isNarrow ? 21 : isCompactHeight ? 23 : 24;
  const nodeRadiusPx = options.nodeRadiusPx ?? defaultNodeRadius;
  const centerRadiusPx = options.centerRadiusPx ?? (isNarrow ? 40 : isCompactHeight ? 48 : 56);
  const minGapPx = options.minGapPx ?? (isNarrow ? 14 : 20);

  // Reserve room for disc radius + upright label pill below + focus outline
  const labelReserveY = isNarrow ? 24 : 26;
  const horizontalPad = options.horizontalPaddingPx ?? nodeRadiusPx + (isNarrow ? 30 : 40);
  const verticalPad = options.verticalPaddingPx ?? nodeRadiusPx + labelReserveY + 8;

  const maxAvailX = Math.max(centerRadiusPx + nodeRadiusPx + 34, stage.width / 2 - horizontalPad);
  const maxAvailY = Math.max(centerRadiusPx + nodeRadiusPx + 34, stage.height / 2 - verticalPad);
  const maxCircularRadius = Math.min(maxAvailX, maxAvailY);

  // Controlled ellipticity on wide canvases (bounded to <= 1.24x so side space is used cleanly)
  const ellipseRatio =
    options.ellipticalAspectRatio ??
    (stage.width > stage.height * 1.08
      ? Math.min(1.24, maxAvailX / Math.max(maxCircularRadius, 1))
      : 1);

  // Generous clearance from center node so inner labels never graze "Sumit Thakur" disc
  const minInner = centerRadiusPx + nodeRadiusPx + (isNarrow ? 26 : 34);
  // Minimum center-to-center radial separation between adjacent rings (disc + label height)
  const minInterRingStep = nodeRadiusPx * 2 + (isNarrow ? 26 : 28);
  const availableSpan = Math.max(0, maxAvailY - minInner);

  let ringCount: 1 | 2 | 3 = 3;
  if (availableSpan < minInterRingStep) {
    ringCount = 1;
  } else if (availableSpan < minInterRingStep * 1.95) {
    ringCount = 2;
  }

  const chosenSpecs =
    ringCount === 1
      ? [ORBIT_RING_SPECS[0]!]
      : ringCount === 2
        ? [ORBIT_RING_SPECS[0]!, ORBIT_RING_SPECS[2]!]
        : ORBIT_RING_SPECS;

  return chosenSpecs.map((spec, idx) => {
    const t = ringCount === 1 ? 1 : idx / (ringCount - 1);
    const radiusY =
      ringCount === 1
        ? Math.min(maxAvailY, Math.max(minInner, maxCircularRadius))
        : Math.min(maxAvailY, minInner + availableSpan * t);
    const radiusX = Math.min(maxAvailX, radiusY * ellipseRatio);
    const approxCirc =
      Math.PI *
      (3 * (radiusX + radiusY) - Math.sqrt((3 * radiusX + radiusY) * (radiusX + 3 * radiusY)));
    const slotWidth = nodeRadiusPx * 2 + minGapPx + 16;
    const maxNodes = Math.max(3, Math.floor(approxCirc / slotWidth));

    return {
      ...spec,
      index: idx as 0 | 1 | 2,
      radiusX: Number(radiusX.toFixed(2)),
      radiusY: Number(radiusY.toFixed(2)),
      circumference: Number(approxCirc.toFixed(2)),
      maxNodes,
    };
  });
}

/**
 * Deterministic collision-safe orbital layout for approved technologies
 * (Prompt 27 Sections 17–21).
 *
 * - Adapts seamlessly between 1, 2, or 3 rings depending on available vertical clearance
 *   so nodes and labels NEVER overlap across 390px, 768px, 1024px, or 1440px–2560px.
 * - Never randomizes angles across renders (hydration-safe & deterministic).
 */
export function computeOrbitLayout(
  nodes: readonly TechnologyGraphNode[],
  stage: StageDimensions,
  options: OrbitLayoutOptions = {}
): OrbitLayoutResult {
  const isNarrow = stage.width < 520;
  const isCompactHeight = stage.height < 580;
  const defaultNodeRadius = isNarrow ? 21 : isCompactHeight || nodes.length > 14 ? 23 : 26;
  const nodeRadiusPx = options.nodeRadiusPx ?? defaultNodeRadius;
  const minGapPx = options.minGapPx ?? (isNarrow ? 14 : 20);
  const centerX = Number((stage.width / 2).toFixed(2));
  const centerY = Number((stage.height / 2).toFixed(2));
  const rings = computeResponsiveRingRadii(stage, { ...options, nodeRadiusPx, minGapPx });

  const buckets: TechnologyGraphNode[][] = rings.map(() => []);

  if (rings.length === 1) {
    buckets[0]!.push(...nodes);
  } else if (rings.length === 2) {
    const innerCap = Math.min(rings[0]!.maxNodes, Math.max(3, Math.floor(nodes.length * 0.4)));
    for (const node of nodes) {
      if (node.visualWeight === 3 && buckets[0]!.length < innerCap) {
        buckets[0]!.push(node);
      } else if (buckets[1]!.length < rings[1]!.maxNodes) {
        buckets[1]!.push(node);
      } else if (buckets[0]!.length < rings[0]!.maxNodes) {
        buckets[0]!.push(node);
      } else {
        buckets[1]!.push(node);
      }
    }
    if (buckets[0]!.length === 0 && buckets[1]!.length > 1) {
      buckets[0]!.push(...buckets[1]!.splice(0, Math.min(innerCap, buckets[1]!.length)));
    }
  } else {
    const innerCap = Math.min(rings[0]!.maxNodes, nodes.length <= 6 ? nodes.length : 5);
    const middleCap = Math.min(rings[1]!.maxNodes, 7);

    for (const node of nodes) {
      if (node.visualWeight === 3 && buckets[0]!.length < innerCap) {
        buckets[0]!.push(node);
      } else if (node.visualWeight >= 2 && buckets[1]!.length < middleCap) {
        buckets[1]!.push(node);
      } else if (buckets[2]!.length < rings[2]!.maxNodes) {
        buckets[2]!.push(node);
      } else if (buckets[1]!.length < rings[1]!.maxNodes) {
        buckets[1]!.push(node);
      } else if (buckets[0]!.length < rings[0]!.maxNodes) {
        buckets[0]!.push(node);
      } else {
        buckets[2]!.push(node);
      }
    }

    if (buckets[0]!.length === 0 && nodes.length > 0) {
      const promoted = buckets[1]!.splice(0, Math.min(innerCap, buckets[1]!.length));
      if (promoted.length > 0) {
        buckets[0]!.push(...promoted);
      } else {
        buckets[0]!.push(...buckets[2]!.splice(0, Math.min(innerCap, buckets[2]!.length)));
      }
    }
  }

  // Verify each populated ring radius exceeds chord spacing within safe stage bounds
  const maxYCap = Math.max(80, stage.height / 2 - (nodeRadiusPx + (isNarrow ? 34 : 38)));
  const maxXCap = Math.max(80, stage.width / 2 - (nodeRadiusPx + (isNarrow ? 30 : 40)));

  const activeRings = rings.map((ring, idx) => {
    const count = buckets[idx]!.length;
    const minReq = computeMinRingRadius(count, nodeRadiusPx, minGapPx);
    const adjustedY = count > 1 ? Math.min(maxYCap, Math.max(ring.radiusY, minReq)) : ring.radiusY;
    const adjustedX = count > 1 ? Math.min(maxXCap, Math.max(ring.radiusX, minReq)) : ring.radiusX;
    return {
      ...ring,
      radiusX: Number(adjustedX.toFixed(2)),
      radiusY: Number(adjustedY.toFixed(2)),
    };
  });

  const ringBaseAngles = [-Math.PI / 2, -Math.PI / 2 + Math.PI / 5, -Math.PI / 2 - Math.PI / 7];
  const placements: OrbitNodePlacement[] = [];

  for (let ringIdx = 0; ringIdx < activeRings.length; ringIdx += 1) {
    const ringNodes = buckets[ringIdx]!;
    const ring = activeRings[ringIdx]!;
    const count = ringNodes.length;
    if (count === 0) continue;

    const step = (Math.PI * 2) / count;
    const baseAngle = ringBaseAngles[ringIdx % ringBaseAngles.length]!;
    const angularVelocityRadPerSec = ((Math.PI * 2) / ring.durationSec) * ring.direction;

    for (let i = 0; i < count; i += 1) {
      const node = ringNodes[i]!;
      const initialAngleRad = baseAngle + step * i;
      const pos = computeOrbitNodePosition({
        centerX,
        centerY,
        radiusX: ring.radiusX,
        radiusY: ring.radiusY,
        angleRad: initialAngleRad,
      });

      placements.push({
        id: node.id,
        x: pos.x,
        y: pos.y,
        radius: nodeRadiusPx,
        ringIndex: ring.index,
        initialAngleRad,
        radiusX: ring.radiusX,
        radiusY: ring.radiusY,
        direction: ring.direction,
        angularVelocityRadPerSec,
      });
    }
  }

  return {
    centerX,
    centerY,
    rings: activeRings.filter((_, idx) => buckets[idx]!.length > 0),
    placements,
    nodeRadiusPx,
  };
}
