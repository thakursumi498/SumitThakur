import type { ConnectionPathGeometry, NodePosition2D } from "@/types/ecosystem";

function deterministicSignFromId(id: string): 1 | -1 {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return hash % 2 === 0 ? 1 : -1;
}

/**
 * Computes a deterministic quadratic Bézier SVG connection path clipped cleanly
 * to the outer perimeter of both source and target nodes (Prompt 27 Section 30).
 *
 * - Never draws lines through icon centers.
 * - Uses midpoint-perpendicular curvature clamped to `maxCurvaturePx`.
 * - Deterministic curvature direction per relationship ID (zero render jumping).
 */
export function computeConnectionPath(params: {
  id: string;
  source: NodePosition2D;
  target: NodePosition2D;
  edgeOffsetPx?: number;
  maxCurvaturePx?: number;
}): ConnectionPathGeometry {
  const { id, source, target, edgeOffsetPx = 4, maxCurvaturePx = 38 } = params;
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const dist = Math.hypot(dx, dy);

  if (dist < 1) {
    const sx = Number(source.x.toFixed(2));
    const sy = Number(source.y.toFixed(2));
    return {
      id,
      sourceId: source.id,
      targetId: target.id,
      d: `M ${sx} ${sy} L ${sx} ${sy}`,
      startX: sx,
      startY: sy,
      controlX: sx,
      controlY: sy,
      endX: sx,
      endY: sy,
      approxLength: 0,
    };
  }

  const ux = dx / dist;
  const uy = dy / dist;

  // Clip start & end points cleanly outside each node's circular boundary
  const startInset = Math.min(source.radius + edgeOffsetPx, dist * 0.42);
  const endInset = Math.min(target.radius + edgeOffsetPx, dist * 0.42);

  const startX = source.x + ux * startInset;
  const startY = source.y + uy * startInset;
  const endX = target.x - ux * endInset;
  const endY = target.y - uy * endInset;

  const spanDist = Math.hypot(endX - startX, endY - startY);
  const midX = (startX + endX) / 2;
  const midY = (startY + endY) / 2;

  // Perpendicular normal vector with bounded deterministic curvature
  const nx = -uy;
  const ny = ux;
  const sign = deterministicSignFromId(id);
  const curvature = Math.min(maxCurvaturePx, spanDist * 0.16) * sign;

  const controlX = midX + nx * curvature;
  const controlY = midY + ny * curvature;

  const sx = Number(startX.toFixed(2));
  const sy = Number(startY.toFixed(2));
  const cx = Number(controlX.toFixed(2));
  const cy = Number(controlY.toFixed(2));
  const ex = Number(endX.toFixed(2));
  const ey = Number(endY.toFixed(2));

  // Quadratic curve arc-length approximation: average of chord and control polygon
  const controlPoly = Math.hypot(cx - sx, cy - sy) + Math.hypot(ex - cx, ey - cy);
  const approxLength = Number(((spanDist + controlPoly) / 2).toFixed(2));

  return {
    id,
    sourceId: source.id,
    targetId: target.id,
    d: `M ${sx} ${sy} Q ${cx} ${cy} ${ex} ${ey}`,
    startX: sx,
    startY: sy,
    controlX: cx,
    controlY: cy,
    endX: ex,
    endY: ey,
    approxLength,
  };
}
