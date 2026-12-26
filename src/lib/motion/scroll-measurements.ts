import type { HorizontalTrackMetrics } from "@/types/motion";

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

/**
 * Computes exact horizontal scroll travel from live DOM track dimensions
 * (Phase 8.3 Section 07).
 *
 * Never hardcodes travel from card count alone — if the track fits inside the
 * available viewport width, `travelPx` is strictly `0` and `canPin` is `false`.
 */
export function computeHorizontalTravel(
  trackScrollWidth: number,
  viewportWidth: number
): HorizontalTrackMetrics {
  const safeTrack = Number.isFinite(trackScrollWidth) ? Math.max(0, trackScrollWidth) : 0;
  const safeViewport = Number.isFinite(viewportWidth) ? Math.max(0, viewportWidth) : 0;
  const travelPx = Math.max(0, Math.round(safeTrack - safeViewport));
  const overflows = travelPx > 12;

  return {
    travelPx: overflows ? travelPx : 0,
    overflows,
    canPin: overflows,
  };
}

/**
 * Computes normalized `[0, 1]` progress derived directly from actual horizontal
 * track translation or native `scrollLeft`.
 */
export function computeHorizontalProgress(currentOffsetPx: number, maxTravelPx: number): number {
  if (!Number.isFinite(maxTravelPx) || maxTravelPx <= 0) return 0;
  if (!Number.isFinite(currentOffsetPx)) return 0;
  return clamp01(Math.abs(currentOffsetPx) / maxTravelPx);
}

/**
 * Resolves the active zero-based card index from normalized track progress.
 */
export function resolveActiveHorizontalCardIndex(progress: number, cardCount: number): number {
  if (!Number.isFinite(cardCount) || cardCount <= 1) return 0;
  const clamped = clamp01(progress);
  return Math.min(cardCount - 1, Math.max(0, Math.round(clamped * (cardCount - 1))));
}

/**
 * Computes the clamped horizontal offset that centers/brings a specific card cleanly
 * into view (used for both native horizontal scrolling and pinned desktop navigation).
 */
export function computeHorizontalCardOffset(
  cardOffsetLeft: number,
  cardWidth: number,
  viewportWidth: number,
  maxTravelPx: number,
  leadingGutterPx = 0
): number {
  if (!Number.isFinite(maxTravelPx) || maxTravelPx <= 0) return 0;
  const safeLeft = Number.isFinite(cardOffsetLeft) ? Math.max(0, cardOffsetLeft) : 0;
  const safeCardW = Number.isFinite(cardWidth) ? Math.max(0, cardWidth) : 0;
  const safeViewport = Number.isFinite(viewportWidth) ? Math.max(0, viewportWidth) : 0;
  const safeGutter = Number.isFinite(leadingGutterPx) ? Math.max(0, leadingGutterPx) : 0;

  // Prefer aligning card near the leading editorial gutter; center if card is narrower than viewport
  const desiredOffset =
    safeCardW > 0 && safeCardW < safeViewport * 0.72
      ? safeLeft - Math.max(safeGutter, (safeViewport - safeCardW) * 0.35)
      : safeLeft - safeGutter;

  return Math.max(0, Math.min(maxTravelPx, Math.round(desiredOffset)));
}

/**
 * Maps a horizontal target ratio `[0, 1]` onto the exact vertical scroll coordinate
 * within a ScrollTrigger pinned range `[startY, endY]` so Previous/Next controls and
 * keyboard Tab focus never fight ScrollTrigger positioning (Sections 11 & 31).
 */
export function computePinScrollTargetY(
  scrollTriggerStart: number,
  scrollTriggerEnd: number,
  targetRatio: number
): number {
  const safeStart = Number.isFinite(scrollTriggerStart) ? scrollTriggerStart : 0;
  const safeEnd = Number.isFinite(scrollTriggerEnd)
    ? Math.max(safeStart, scrollTriggerEnd)
    : safeStart;
  const clampedRatio = clamp01(targetRatio);
  return Math.round(safeStart + (safeEnd - safeStart) * clampedRatio);
}

/**
 * Computes the minimum safe image overscan scale for a given parallax travel percentage
 * so vertical or horizontal translation NEVER reveals empty container edges (Section 16).
 */
export function computeOverscanParallaxScale(intensityPercent: number, safetyMargin = 1.2): number {
  if (!Number.isFinite(intensityPercent) || intensityPercent <= 0) return 1;
  const clamped = Math.min(20, Math.max(0, intensityPercent));
  return Number((1 + (clamped * safetyMargin) / 100).toFixed(4));
}
