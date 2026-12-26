"use client";

import { threeSceneConfig } from "@/lib/three/scene-config";
import type { ThreeQualityTier } from "@/types/three";

export interface SceneLightingProps {
  qualityTier: Exclude<ThreeQualityTier, "fallback">;
}

/**
 * Restrained real-time studio light rig complementing `SceneEnvironment`
 * (Phase 8.1 Section 11). Uses minimal lights with zero costly shadow maps.
 */
export function SceneLighting({ qualityTier }: SceneLightingProps) {
  return (
    <>
      {/* Subtle neutral base lift preventing pure-black metallic planes */}
      <ambientLight intensity={0.28} color="#DFE4EE" />

      {/* Crisp upper-left key light sculpting the S ribbon & T chamfers */}
      <directionalLight position={[-3.8, 4.4, 4.8]} intensity={1.65} color="#F7F9FC" />

      {/* Restrained Electric Blue signature rim light separating silhouette from #1C1D20 */}
      <directionalLight
        position={[4.2, -1.6, -2.6]}
        intensity={1.35}
        color={threeSceneConfig.accentColor}
      />

      {qualityTier !== "low" ? (
        <pointLight position={[2.2, 2.4, 3.2]} intensity={0.95} distance={12} color="#B8C8FF" />
      ) : null}
    </>
  );
}
