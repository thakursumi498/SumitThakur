"use client";

import { useSyncExternalStore } from "react";
import { ANIMATION_CONFIG } from "@/lib/animations/config";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import {
  getServerMotionPreference,
  getUserMotionPreference,
  subscribeUserMotionPreference,
  toggleUserMotionPreference,
} from "@/lib/interactions/motion-preference";
import { showToast } from "@/lib/interactions/toast-store";
import { cn } from "@/lib/utils";

export interface MotionPreferenceProps {
  /** Surface styling adaptation ("dark" for footer/drawer, "light" for playground) */
  tone?: "dark" | "light";
  className?: string;
}

/**
 * Lightweight user motion preference toggle (Phase 8.4 Section 28).
 *
 * - Respects OS `prefers-reduced-motion: reduce` by default and NEVER overrides an OS
 *   reduced-motion setting into more intense animations.
 * - Allows visitors on standard-motion devices to reduce decorative animations across the
 *   entire site (magnetic motion, 3D idle rotation, horizontal pinning, liquid shaders,
 *   custom cursor, and Easter eggs).
 */
export function MotionPreference({ tone = "dark", className }: MotionPreferenceProps) {
  const systemReduced = useMediaQuery(ANIMATION_CONFIG.mediaQueries.reducedMotion, false);
  const userPref = useSyncExternalStore(
    subscribeUserMotionPreference,
    getUserMotionPreference,
    getServerMotionPreference
  );

  const isReduced = systemReduced || userPref === "reduced";

  const handleToggle = () => {
    if (systemReduced) {
      showToast({
        kind: "info",
        title: "Reduced motion enforced by system",
        description: "Your operating system prefers reduced motion; optional effects remain off.",
      });
      return;
    }

    const next = toggleUserMotionPreference();
    showToast({
      kind: "info",
      title: next === "reduced" ? "Reduced motion enabled" : "Standard motion restored",
      description:
        next === "reduced"
          ? "Optional decorative motion, shaders, and pinning are paused."
          : "Interactive motion and scroll choreography are active.",
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={isReduced}
      data-motion-preference-toggle=""
      data-tone={tone}
      title={
        systemReduced
          ? "Reduced motion enforced by your operating system setting"
          : isReduced
            ? "Reduced motion active — click to restore standard motion"
            : "Standard motion active — click to enable reduced motion"
      }
      className={cn("mi-motion-toggle", className)}
    >
      <span
        aria-hidden="true"
        className="mi-motion-dot"
        data-reduced={isReduced ? "true" : "false"}
      />
      <span>
        {systemReduced
          ? "Motion: Reduced (OS)"
          : isReduced
            ? "Motion: Reduced"
            : "Motion: Standard"}
      </span>
    </button>
  );
}
