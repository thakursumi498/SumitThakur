"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { getQualitySpec } from "@/lib/three/capability";
import { threeSceneConfig } from "@/lib/three/scene-config";
import type { ThreePointerState, ThreeQualityTier, ThreeScrollState } from "@/types/three";
import { SceneEnvironment } from "./SceneEnvironment";
import { SceneLighting } from "./SceneLighting";
import { SignatureSculpture } from "./SignatureSculpture";

export interface SceneCanvasProps {
  qualityTier: Exclude<ThreeQualityTier, "fallback">;
  pointerRef: RefObject<ThreePointerState>;
  scrollRef: RefObject<ThreeScrollState>;
  isInView: boolean;
  isPaused: boolean;
  isTouchPrimary: boolean;
  onReady: () => void;
  onContextLost: () => void;
  onPerformanceDegrade: () => void;
}

/**
 * Dynamically loaded React Three Fiber `<Canvas>` boundary (Phase 8.1 Sections 08, 09, 15, 19, 26).
 *
 * - Mounted purely on the client via `next/dynamic({ ssr: false })` only when visible and capable.
 * - Pauses rendering (`frameloop="demand"`) whenever scrolled offscreen, tab hidden, or user paused.
 * - Handles `webglcontextlost` gracefully by invoking `onContextLost` to swap immediately back
 *   to `<SceneFallback />` without crashing or creating infinite recovery loops.
 */
export function SceneCanvas({
  qualityTier,
  pointerRef,
  scrollRef,
  isInView,
  isPaused,
  isTouchPrimary,
  onReady,
  onContextLost,
  onPerformanceDegrade,
}: SceneCanvasProps) {
  const [isTabVisible, setIsTabVisible] = useState(true);
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const handleVisibility = () => {
      setIsTabVisible(!document.hidden);
    };
    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, []);

  const spec = getQualitySpec(qualityTier);
  const shouldRenderContinuously = isInView && isTabVisible && !isPaused;

  return (
    <Canvas
      dpr={[spec.dpr[0], spec.dpr[1]]}
      frameloop={shouldRenderContinuously ? "always" : "demand"}
      camera={{
        fov: threeSceneConfig.camera.fov,
        near: threeSceneConfig.camera.near,
        far: threeSceneConfig.camera.far,
        position: [...threeSceneConfig.camera.position],
      }}
      gl={{
        antialias: spec.antialias,
        alpha: true,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        const domElement = gl.domElement;
        domElement.setAttribute("aria-hidden", "true");
        domElement.setAttribute("tabindex", "-1");

        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost();
        };

        domElement.addEventListener("webglcontextlost", handleLost, false);
        cleanupRef.current = () => {
          domElement.removeEventListener("webglcontextlost", handleLost, false);
        };

        onReady();
      }}
      className="three-canvas-root"
    >
      <SceneEnvironment resolution={spec.envResolution} />
      <SceneLighting qualityTier={qualityTier} />
      <SignatureSculpture
        qualityTier={qualityTier}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        isPaused={isPaused}
        isTouchPrimary={isTouchPrimary}
        onPerformanceDegrade={onPerformanceDegrade}
      />
    </Canvas>
  );
}

export default SceneCanvas;
