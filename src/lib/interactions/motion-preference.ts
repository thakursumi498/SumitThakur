/**
 * Optional User Motion Preference Store (Phase 8.4 Section 28).
 *
 * - Defaults strictly to `"system"` so OS `prefers-reduced-motion` is always respected.
 * - Allows visitors on standard-motion systems to opt into `"reduced"` motion, turning off
 *   magnetic attraction, 3D idle animations, scroll choreography, liquid shaders, custom
 *   cursor, and decorative Easter eggs across the entire app via `useReducedMotion()`.
 * - NEVER overrides an OS `prefers-reduced-motion: reduce` setting into more intense motion.
 * - Persists ONLY the non-sensitive string `"reduced"` in `localStorage`.
 */
export type UserMotionPreference = "system" | "reduced";

const STORAGE_KEY = "st-motion-preference";

let currentPreference: UserMotionPreference = "system";
let hasHydratedStorage = false;
const listeners = new Set<() => void>();

function syncDomAttribute(pref: UserMotionPreference): void {
  if (typeof document === "undefined") return;
  if (pref === "reduced") {
    document.documentElement.dataset.motionPreference = "reduced";
  } else {
    delete document.documentElement.dataset.motionPreference;
  }
}

function hydrateFromStorageOnce(): void {
  if (hasHydratedStorage || typeof window === "undefined") return;
  hasHydratedStorage = true;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "reduced") {
      currentPreference = "reduced";
      syncDomAttribute("reduced");
    }
  } catch {
    // Storage unavailable (private browsing / restricted storage) — fail silently to "system"
  }
}

export function getUserMotionPreference(): UserMotionPreference {
  hydrateFromStorageOnce();
  return currentPreference;
}

export function getServerMotionPreference(): UserMotionPreference {
  return "system";
}

export function setUserMotionPreference(next: UserMotionPreference): void {
  hydrateFromStorageOnce();
  if (currentPreference === next) return;
  currentPreference = next;
  syncDomAttribute(next);

  if (typeof window !== "undefined") {
    try {
      if (next === "reduced") {
        window.localStorage.setItem(STORAGE_KEY, "reduced");
      } else {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Non-fatal
    }
  }

  for (const listener of listeners) {
    listener();
  }
}

export function toggleUserMotionPreference(): UserMotionPreference {
  const next: UserMotionPreference = getUserMotionPreference() === "reduced" ? "system" : "reduced";
  setUserMotionPreference(next);
  return next;
}

export function subscribeUserMotionPreference(listener: () => void): () => void {
  hydrateFromStorageOnce();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Pure resolver enforcing Section 28: system reduced motion can never be weakened */
export function resolveEffectiveReducedMotion(
  systemReduced: boolean,
  userPreference: UserMotionPreference
): boolean {
  return systemReduced || userPreference === "reduced";
}
