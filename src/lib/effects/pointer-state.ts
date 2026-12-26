import type { PointerVelocitySnapshot } from "@/types";

export interface PointerVelocityTrackerOptions {
  /** Base exponential smoothing rate for pointer position (1/s) */
  readonly positionSmoothing?: number;
  /** Exponential smoothing rate for hover progress (1/s) */
  readonly hoverSmoothing?: number;
  /** Velocity decay rate when pointer slows or stops (1/s) */
  readonly velocityDecay?: number;
  /** Maximum normalized velocity magnitude per axis */
  readonly maxVelocity?: number;
  /** Sensitivity multiplier scaling raw pointer delta into velocity */
  readonly sensitivity?: number;
  /** Epsilon threshold below which tracker reports `isSettled = true` */
  readonly settleEpsilon?: number;
}

export interface PointerVelocityTracker {
  /** Update normalized pointer target (`x`, `y` in `[0, 1]` UV space) */
  setPointer: (u: number, v: number) => void;
  /** Update hover target (`true` -> 1, `false` -> 0) */
  setHovered: (hovered: boolean) => void;
  /** Inject an external velocity impulse (e.g. from global cursor speed on floating previews) */
  addImpulse: (dxNormalized: number, dyNormalized: number) => void;
  /** Snap pointer immediately without generating an artificial velocity spike */
  snapPointer: (u: number, v: number) => void;
  /** Advance simulation by `dtSeconds` (frame-rate independent) and return snapshot */
  step: (dtSeconds: number) => PointerVelocitySnapshot;
  /** Reset cleanly to neutral resting state */
  reset: () => void;
  /** Read current snapshot without advancing time */
  getSnapshot: () => PointerVelocitySnapshot;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(1, value));
}

function clampAxis(value: number, max: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(-max, Math.min(max, value));
}

/**
 * Allocation-free, frame-rate-independent damped pointer & velocity controller
 * (Phase 8.2 Sections 06–07).
 *
 * Keeps all mutable state outside React so shader uniforms update at 60–120fps
 * with zero per-frame React re-renders, decays cleanly to rest when idle, and
 * reports `isSettled` so WebGL animation frames stop completely at rest.
 */
export function createPointerVelocityTracker(
  options: PointerVelocityTrackerOptions = {}
): PointerVelocityTracker {
  const positionSmoothing = options.positionSmoothing ?? 11;
  const hoverSmoothing = options.hoverSmoothing ?? 7.5;
  const velocityDecay = options.velocityDecay ?? 8.5;
  const maxVelocity = options.maxVelocity ?? 1.25;
  const sensitivity = options.sensitivity ?? 0.85;
  const settleEpsilon = options.settleEpsilon ?? 0.0015;

  let targetX = 0.5;
  let targetY = 0.5;
  let currentX = 0.5;
  let currentY = 0.5;
  let lastRawX = 0.5;
  let lastRawY = 0.5;
  let hasInitialPoint = false;

  let targetHover = 0;
  let currentHover = 0;

  let vx = 0;
  let vy = 0;

  const buildSnapshot = (): PointerVelocitySnapshot => {
    const speed = Math.hypot(vx, vy);
    const isSettled =
      targetHover === 0 &&
      currentHover <= settleEpsilon &&
      speed <= settleEpsilon &&
      Math.hypot(targetX - currentX, targetY - currentY) <= settleEpsilon;

    return {
      x: currentX,
      y: currentY,
      vx,
      vy,
      speed,
      hover: currentHover,
      isSettled,
    };
  };

  return {
    setPointer(u: number, v: number) {
      const nextX = clamp01(u);
      const nextY = clamp01(v);
      if (!hasInitialPoint) {
        hasInitialPoint = true;
        targetX = nextX;
        targetY = nextY;
        currentX = nextX;
        currentY = nextY;
        lastRawX = nextX;
        lastRawY = nextY;
        return;
      }

      const dx = (nextX - lastRawX) * 14 * sensitivity;
      const dy = (nextY - lastRawY) * 14 * sensitivity;

      vx = clampAxis(vx + dx * 0.45, maxVelocity);
      vy = clampAxis(vy + dy * 0.45, maxVelocity);

      lastRawX = nextX;
      lastRawY = nextY;
      targetX = nextX;
      targetY = nextY;
    },

    snapPointer(u: number, v: number) {
      const nextX = clamp01(u);
      const nextY = clamp01(v);
      hasInitialPoint = true;
      targetX = nextX;
      targetY = nextY;
      currentX = nextX;
      currentY = nextY;
      lastRawX = nextX;
      lastRawY = nextY;
    },

    addImpulse(dxNormalized: number, dyNormalized: number) {
      if (!Number.isFinite(dxNormalized) || !Number.isFinite(dyNormalized)) return;
      vx = clampAxis(vx + dxNormalized * sensitivity, maxVelocity);
      vy = clampAxis(vy + dyNormalized * sensitivity, maxVelocity);
    },

    setHovered(hovered: boolean) {
      targetHover = hovered ? 1 : 0;
      if (!hovered) {
        targetX = 0.5;
        targetY = 0.5;
        hasInitialPoint = false;
      }
    },

    step(dtSeconds: number) {
      // Clamp dt so tab switches never cause single-frame jumps
      const dt = Number.isFinite(dtSeconds) ? Math.max(0.001, Math.min(dtSeconds, 0.05)) : 1 / 60;

      const posAlpha = 1 - Math.exp(-positionSmoothing * dt);
      const hoverAlpha = 1 - Math.exp(-hoverSmoothing * dt);
      const decayFactor = Math.exp(-velocityDecay * dt);

      currentX += (targetX - currentX) * posAlpha;
      currentY += (targetY - currentY) * posAlpha;
      currentHover += (targetHover - currentHover) * hoverAlpha;

      vx *= decayFactor;
      vy *= decayFactor;

      if (Math.abs(vx) < 0.0004) vx = 0;
      if (Math.abs(vy) < 0.0004) vy = 0;
      if (targetHover === 0 && currentHover < settleEpsilon) {
        currentHover = 0;
      } else if (targetHover === 1 && 1 - currentHover < settleEpsilon) {
        currentHover = 1;
      }

      return buildSnapshot();
    },

    reset() {
      targetX = 0.5;
      targetY = 0.5;
      currentX = 0.5;
      currentY = 0.5;
      lastRawX = 0.5;
      lastRawY = 0.5;
      hasInitialPoint = false;
      targetHover = 0;
      currentHover = 0;
      vx = 0;
      vy = 0;
    },

    getSnapshot() {
      return buildSnapshot();
    },
  };
}
