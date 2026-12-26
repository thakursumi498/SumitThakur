"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  downgradeQualityTier,
  probeBrowserThreeCapabilities,
  selectInitialQualityTier,
} from "@/lib/three/capability";
import { threeSceneConfig } from "@/lib/three/scene-config";
import type { ThreeQualityTier } from "@/types/three";

export interface SceneQualityContextValue {
  readonly qualityTier: ThreeQualityTier;
  readonly isTouchPrimary: boolean;
  readonly isProbed: boolean;
  readonly isPaused: boolean;
  readonly togglePause: () => void;
  readonly stepDownQuality: () => void;
  readonly forceFallback: () => void;
}

const SceneQualityContext = createContext<SceneQualityContextValue>({
  qualityTier: "fallback",
  isTouchPrimary: false,
  isProbed: false,
  isPaused: false,
  togglePause: () => {},
  stepDownQuality: () => {},
  forceFallback: () => {},
});

export interface SceneQualityProviderProps {
  children: ReactNode;
  /** Optional explicit override for deterministic testing or disabling */
  enabled?: boolean;
}

/**
 * Scoped capability & adaptive quality coordinator for the WebGL showcase
 * (Phase 8.1 Sections 17, 18, 24, 26).
 *
 * - Runs browser capability probing once on the client (never during SSR).
 * - Supports at most `maxAutoDowngrades` controlled step-downs so quality never oscillates.
 * - Immediately yields `"fallback"` when reduced motion is active or WebGL is disabled.
 */
export function SceneQualityProvider({
  children,
  enabled = threeSceneConfig.enabled,
}: SceneQualityProviderProps) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = isReducedMotion || motionProfile === "reduced";

  const [tierState, setTierState] = useState<{
    tier: ThreeQualityTier;
    isTouchPrimary: boolean;
    probed: boolean;
  }>({
    tier: "fallback",
    isTouchPrimary: false,
    probed: false,
  });

  const [isPaused, setIsPaused] = useState(false);
  const downgradeCountRef = useRef(0);

  useEffect(() => {
    const signals = probeBrowserThreeCapabilities(effectiveReduced);
    const resolved = selectInitialQualityTier(signals, {
      enabled,
      mobilePolicy: threeSceneConfig.mobilePolicy,
    });
    downgradeCountRef.current = 0;

    const frameId = window.requestAnimationFrame(() => {
      setTierState({
        tier: resolved,
        isTouchPrimary: signals.isTouchPrimary,
        probed: true,
      });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [effectiveReduced, enabled]);

  const togglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const stepDownQuality = useCallback(() => {
    if (downgradeCountRef.current >= threeSceneConfig.performance.maxAutoDowngrades) {
      return;
    }
    downgradeCountRef.current += 1;
    setTierState((prev) => ({
      ...prev,
      tier: downgradeQualityTier(prev.tier),
    }));
  }, []);

  const forceFallback = useCallback(() => {
    setTierState((prev) => ({
      ...prev,
      tier: "fallback",
    }));
  }, []);

  const value = useMemo<SceneQualityContextValue>(
    () => ({
      qualityTier: effectiveReduced || !enabled ? "fallback" : tierState.tier,
      isTouchPrimary: tierState.isTouchPrimary,
      isProbed: tierState.probed,
      isPaused,
      togglePause,
      stepDownQuality,
      forceFallback,
    }),
    [
      effectiveReduced,
      enabled,
      tierState.tier,
      tierState.isTouchPrimary,
      tierState.probed,
      isPaused,
      togglePause,
      stepDownQuality,
      forceFallback,
    ]
  );

  return <SceneQualityContext.Provider value={value}>{children}</SceneQualityContext.Provider>;
}

export function useSceneQuality(): SceneQualityContextValue {
  return useContext(SceneQualityContext);
}
