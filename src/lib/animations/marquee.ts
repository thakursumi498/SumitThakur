import { MOTION_TOKENS } from "./config";

export interface MarqueeVelocityOptions {
  /** Maximum speed multiplier under rapid scrolling (e.g. 2.5 => up to 2.5x base speed). */
  maxSpeedMultiplier?: number;
  /** Scales normalized scroll velocity [0, 1] into additional speed boost. */
  velocitySensitivity?: number;
  /** Disables scroll-velocity acceleration (reduced motion or simplified mobile profile). */
  disabled?: boolean;
}

export interface MarqueeMeasurementSnapshot {
  viewportWidth: number;
  unitWidth: number;
  /** Number of decorative clone units rendered after the primary unit to eliminate blank gaps. */
  cloneCount: number;
}

const MIN_CLONE_COUNT = 2;
const MAX_CLONE_COUNT = 10;

/**
 * Calculates how many decorative clones are required so the marquee track always spans
 * at least `viewportWidth + unitWidth` past the wrap seam across 320px–2560px+ screens.
 */
export function computeMarqueeCloneCount(viewportWidth: number, unitWidth: number): number {
  if (!Number.isFinite(viewportWidth) || !Number.isFinite(unitWidth) || unitWidth <= 1) {
    return MIN_CLONE_COUNT;
  }

  const needed = Math.ceil(viewportWidth / unitWidth) + 1;
  return Math.max(MIN_CLONE_COUNT, Math.min(MAX_CLONE_COUNT, needed));
}

/**
 * Wraps a horizontal pixel translation seamlessly into `[-unitWidth, 0)` without jumps.
 */
export function wrapMarqueeOffset(offset: number, unitWidth: number): number {
  if (!Number.isFinite(offset) || !Number.isFinite(unitWidth) || unitWidth <= 0) {
    return 0;
  }

  let wrapped = offset % unitWidth;
  if (wrapped > 0) {
    wrapped -= unitWidth;
  }
  if (Object.is(wrapped, -0)) {
    return 0;
  }
  return wrapped;
}

/**
 * Preserves the exact relative loop phase (`offset / unitWidth`) when typography width
 * changes due to viewport resizing, zoom, orientation changes, or font loading completion.
 */
export function preserveRelativeMarqueeOffset(
  currentOffset: number,
  previousUnitWidth: number,
  nextUnitWidth: number
): number {
  if (
    !Number.isFinite(previousUnitWidth) ||
    !Number.isFinite(nextUnitWidth) ||
    previousUnitWidth <= 0 ||
    nextUnitWidth <= 0
  ) {
    return 0;
  }

  const normalizedPhase = wrapMarqueeOffset(currentOffset, previousUnitWidth) / previousUnitWidth;
  return wrapMarqueeOffset(normalizedPhase * nextUnitWidth, nextUnitWidth);
}

/**
 * Frame-rate independent exponential smoothing factor for natural 0.3–0.6s damping
 * without creating per-scroll GSAP tween allocations or speed oscillation.
 */
export function computeDampedFactor(dtSeconds: number, durationSec: number): number {
  const safeDt = Math.max(0, Math.min(dtSeconds, 0.05));
  const tau = Math.max(durationSec * 0.32, 0.04);
  return 1 - Math.exp(-safeDt / tau);
}

/**
 * Maps clamped normalized scroll velocity `[0, 1]` into a smooth `[1, maxSpeedMultiplier]`
 * multiplier (idle `1.0x`, normal scroll `~1.25x–1.8x`, fast scroll clamped at `maxSpeedMultiplier`).
 */
export function computeTargetVelocityMultiplier(
  normalizedVelocity: number,
  options: MarqueeVelocityOptions = {}
): number {
  if (options.disabled) {
    return 1;
  }

  const maxMult = Math.max(
    1,
    options.maxSpeedMultiplier ?? MOTION_TOKENS.marquee.maxSpeedMultiplier
  );
  const sensitivity = Math.max(
    0,
    options.velocitySensitivity ?? MOTION_TOKENS.marquee.velocitySensitivity
  );
  const clampedAbsVelocity = Math.max(0, Math.min(1, Math.abs(normalizedVelocity)));

  return Math.min(maxMult, 1 + clampedAbsVelocity * sensitivity);
}
