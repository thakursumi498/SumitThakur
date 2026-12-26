"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { threeSceneConfig } from "@/lib/three/scene-config";

export interface SceneEnvironmentProps {
  resolution: number;
}

/**
 * Procedural studio PMREM reflection environment (Phase 8.1 Sections 11 & 21).
 *
 * Uses Drei `<Environment frames={1}>` + `<Lightformer>` studio softboxes instead of
 * downloading external HDR files from remote CDNs — zero network latency, zero license
 * ambiguity, renders once at initialization into a GPU cubemap, and yields liquid chrome
 * reflections with restrained Electric Blue (`#455CE9`) rim highlights.
 */
export function SceneEnvironment({ resolution }: SceneEnvironmentProps) {
  return (
    <Environment resolution={resolution} frames={1}>
      {/* Overhead neutral gallery softbox strip */}
      <Lightformer
        form="rect"
        intensity={3.1}
        color="#FFFFFF"
        scale={[7, 2.2, 1]}
        position={[0, 4.5, 1.5]}
        rotation={[Math.PI / 2.2, 0, 0]}
      />

      {/* Left crisp silver key reflection panel */}
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#E6ECFA"
        scale={[3.5, 6, 1]}
        position={[-5.2, 0.8, 2.4]}
        rotation={[0, Math.PI / 2.6, 0]}
      />

      {/* Right restrained Electric Blue signature rim strip */}
      <Lightformer
        form="rect"
        intensity={3.4}
        color={threeSceneConfig.accentColor}
        scale={[2.6, 6.2, 1]}
        position={[5.0, -0.2, 1.8]}
        rotation={[0, -Math.PI / 2.5, 0]}
      />

      {/* Back-right high cool rim accent for silhouette separation */}
      <Lightformer
        form="ring"
        intensity={1.8}
        color="#8CA4FF"
        scale={3.4}
        position={[2.4, 2.6, -4.5]}
        target={[0, 0, 0]}
      />

      {/* Subtle underside fill bounce so metallic planes never fall completely black */}
      <Lightformer
        form="rect"
        intensity={1.1}
        color="#363B48"
        scale={[8, 4, 1]}
        position={[0, -4.2, 1.2]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </Environment>
  );
}
