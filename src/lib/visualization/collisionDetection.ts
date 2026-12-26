import type { CollisionPair, NodePosition2D, StageDimensions } from "@/types/ecosystem";

/**
 * Detects any overlapping node pairs given an additional spacing buffer (for labels + focus rings).
 */
export function detectNodeCollisions(
  nodes: readonly NodePosition2D[],
  minGapPx = 14
): readonly CollisionPair[] {
  const collisions: CollisionPair[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    const a = nodes[i]!;
    for (let j = i + 1; j < nodes.length; j += 1) {
      const b = nodes[j]!;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      const minRequiredDistance = a.radius + b.radius + minGapPx;
      if (distance < minRequiredDistance - 0.5) {
        collisions.push({
          aId: a.id,
          bId: b.id,
          distance: Number(distance.toFixed(2)),
          minRequiredDistance: Number(minRequiredDistance.toFixed(2)),
        });
      }
    }
  }
  return collisions;
}

/**
 * Minimum ring radius required to place `nodeCount` items cleanly along a circle
 * with center-to-center chord spacing `>= nodeDiameter + minGapPx`.
 */
export function computeMinRingRadius(
  nodeCount: number,
  nodeRadiusPx: number,
  minGapPx = 18
): number {
  if (nodeCount <= 1) return 0;
  const minSpacing = nodeRadiusPx * 2 + minGapPx;
  if (nodeCount === 2) return minSpacing * 0.65;
  const sinHalfStep = Math.sin(Math.PI / nodeCount);
  return minSpacing / (2 * Math.max(sinHalfStep, 0.05));
}

/**
 * Clamps a node position strictly inside stage boundaries with explicit horizontal/vertical
 * padding for node radius, label pill, hover scale, and keyboard focus outline.
 */
export function clampPointToBounds(
  x: number,
  y: number,
  bounds: StageDimensions,
  padX: number,
  padY: number
): { x: number; y: number } {
  const minX = Math.min(padX, bounds.width / 2);
  const maxX = Math.max(minX, bounds.width - padX);
  const minY = Math.min(padY, bounds.height / 2);
  const maxY = Math.max(minY, bounds.height - padY);
  return {
    x: Math.min(maxX, Math.max(minX, x)),
    y: Math.min(maxY, Math.max(minY, y)),
  };
}

/**
 * Deterministic iterative pairwise collision solver for static cluster layouts.
 * Separates overlapping nodes smoothly while respecting stage bounds and center exclusion zone.
 */
export function resolvePairwiseCollisions<T extends NodePosition2D>(
  nodes: readonly T[],
  bounds: StageDimensions,
  options?: {
    minGapPx?: number;
    padX?: number;
    padY?: number;
    centerExclusionRadius?: number;
    maxIterations?: number;
  }
): readonly T[] {
  const minGapPx = options?.minGapPx ?? 16;
  const padX = options?.padX ?? 48;
  const padY = options?.padY ?? 48;
  const centerExclusionRadius = options?.centerExclusionRadius ?? 0;
  const maxIterations = options?.maxIterations ?? 24;

  const working: Array<Omit<T, "x" | "y"> & { x: number; y: number }> = nodes.map((n) => ({
    ...n,
    x: n.x,
    y: n.y,
  }));
  const cx = bounds.width / 2;
  const cy = bounds.height / 2;

  for (let iter = 0; iter < maxIterations; iter += 1) {
    let moved = false;

    for (let i = 0; i < working.length; i += 1) {
      const a = working[i]!;

      // Respect center node exclusion zone
      if (centerExclusionRadius > 0) {
        const cdx = a.x - cx;
        const cdy = a.y - cy;
        const cdist = Math.hypot(cdx, cdy);
        const minCenterDist = centerExclusionRadius + a.radius + 14;
        if (cdist < minCenterDist) {
          const angle =
            cdist > 0.001 ? Math.atan2(cdy, cdx) : (i / Math.max(working.length, 1)) * Math.PI * 2;
          a.x = cx + Math.cos(angle) * minCenterDist;
          a.y = cy + Math.sin(angle) * minCenterDist;
          moved = true;
        }
      }

      for (let j = i + 1; j < working.length; j += 1) {
        const b = working[j]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius + minGapPx;

        if (dist < minDist) {
          const overlap = (minDist - dist) / 2 + 0.5;
          const angle = dist > 0.001 ? Math.atan2(dy, dx) : ((i + j) * 1.1) % (Math.PI * 2);
          const pushX = Math.cos(angle) * overlap;
          const pushY = Math.sin(angle) * overlap;
          a.x -= pushX;
          a.y -= pushY;
          b.x += pushX;
          b.y += pushY;
          moved = true;
        }
      }

      const clampedA = clampPointToBounds(a.x, a.y, bounds, padX, padY);
      a.x = clampedA.x;
      a.y = clampedA.y;
    }

    if (!moved) break;
  }

  return working.map((n) => ({
    ...n,
    x: Number(n.x.toFixed(2)),
    y: Number(n.y.toFixed(2)),
  })) as unknown as readonly T[];
}
