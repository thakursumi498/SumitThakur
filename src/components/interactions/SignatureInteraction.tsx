"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { siteConfig } from "@/config/site";
import { featureFlags } from "@/lib/interactions/feature-flags";
import { showToast } from "@/lib/interactions/toast-store";

let hasLoggedConsoleSignature = false;

/**
 * Single clean once-per-session developer console signature (Phase 8.4 Section 24).
 *
 * - Strictly outputs once (React Strict Mode safe via module guard).
 * - Contains zero sensitive data, zero environment details, zero misleading claims.
 * - Disabled cleanly when `featureFlags.easterEggsEnabled === false`.
 */
export function ConsoleSignature() {
  useEffect(() => {
    if (!featureFlags.easterEggsEnabled || hasLoggedConsoleSignature) return;
    hasLoggedConsoleSignature = true;

    const labLine = featureFlags.playgroundEnabled
      ? "Explore the interactive experiments at /playground"
      : "Built with Next.js App Router, TypeScript, GSAP, Lenis & Three.js.";

    console.info(
      `%c${siteConfig.name}%c — Curious about how this portfolio was built? ${labLine}`,
      "background:#1C1D20;color:#FFFFFF;padding:3px 7px;border-radius:3px;font-weight:600;",
      "color:#455CE9;font-weight:500;"
    );
  }, []);

  return null;
}

/**
 * Tasteful brand-wordmark Easter egg (Phase 8.4 Section 23).
 *
 * Clicking the `© Code by Sumit` wordmark 3 times within 1.8s while already on `/`
 * triggers a brief original SVG signature flourish and a friendly creative-developer toast
 * linking to `/playground` — never disrupting navigation, flashing, or looping infinitely.
 */
export function useSignatureEasterEgg() {
  const pathname = usePathname() || "/";
  const { isReducedMotion } = useAnimationContext();
  const clicksRef = useRef<number[]>([]);
  const timerRef = useRef<number | null>(null);
  const [isSignatureActive, setIsSignatureActive] = useState(false);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const registerWordmarkClick = useCallback(() => {
    if (!featureFlags.easterEggsEnabled || isReducedMotion || pathname !== "/") {
      return;
    }

    const now = Date.now();
    clicksRef.current = [...clicksRef.current.filter((t) => now - t < 1800), now];

    if (clicksRef.current.length >= 3) {
      clicksRef.current = [];
      setIsSignatureActive(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setIsSignatureActive(false);
        timerRef.current = null;
      }, 2400);

      showToast({
        id: "signature-easter-egg",
        kind: "info",
        title: "Crafted with curiosity.",
        description: `You found the hidden signature — built by ${siteConfig.name} in ${siteConfig.location.city}.`,
        actionLabel: featureFlags.playgroundEnabled ? "Open Playground" : undefined,
        actionHref: featureFlags.playgroundEnabled ? "/playground" : undefined,
        durationMs: 4600,
      });
    }
  }, [isReducedMotion, pathname]);

  return { isSignatureActive, registerWordmarkClick };
}

/**
 * Brief original calligraphic SVG stroke flourish shown next to the wordmark when activated.
 */
export function SignatureFlourish({ active }: { active: boolean }) {
  if (!active) return null;

  return (
    <span aria-hidden="true" data-signature-flourish="" className="mi-signature-flourish">
      <svg width="26" height="14" viewBox="0 0 26 14" fill="none" focusable="false">
        <path
          d="M2 10.5C6.5 2.5 11.5 2.5 13 7C14.5 11.5 19.5 11.5 24 3.5"
          stroke="var(--color-electric-blue)"
          strokeWidth="1.6"
          strokeLinecap="round"
          className="mi-signature-path"
        />
      </svg>
    </span>
  );
}
