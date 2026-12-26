"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  createBrushedMetalRoughnessTexture,
  disposeThreeResources,
} from "@/lib/three/asset-loader";
import { getQualitySpec } from "@/lib/three/capability";
import { threeSceneConfig } from "@/lib/three/scene-config";
import type { ThreePointerState, ThreeQualityTier, ThreeScrollState } from "@/types/three";

export interface SignatureSculptureProps {
  qualityTier: Exclude<ThreeQualityTier, "fallback">;
  pointerRef: RefObject<ThreePointerState>;
  scrollRef: RefObject<ThreeScrollState>;
  isPaused: boolean;
  isTouchPrimary: boolean;
  onPerformanceDegrade?: () => void;
}

/**
 * Builds a centered rounded-rectangle 2D shape for crisp chamfered extruded geometry.
 */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw, hh);

  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

/**
 * Original procedural sculptural ST Monogram (Phase 8.1 Sections 04, 05, 10, 12–14, 20).
 *
 * Composition:
 * - Sweeping 3D satin-chrome `"S"` ribbon built from a smooth `CatmullRomCurve3`
 *   with precision hemisphere end-caps weaving gently through Z depth.
 * - Interlocking anodized dark-titanium `"T"` crossbar & vertical spine crafted from
 *   chamfered `ExtrudeGeometry` recessed symmetrically behind the S crossover.
 * - Restrained cobalt-steel orbital framing ring catching Electric Blue (`#455CE9`) highlights.
 *
 * Single Animation Owner:
 * - One `useFrame` hook combines idle floating/sway, clamped damped pointer tilt,
 *   and GSAP-supplied `scrollRef.current.progress` — zero React state updates per frame
 *   and zero conflict with GSAP ScrollTrigger.
 */
export function SignatureSculpture({
  qualityTier,
  pointerRef,
  scrollRef,
  isPaused,
  isTouchPrimary,
  onPerformanceDegrade,
}: SignatureSculptureProps) {
  const rootGroupRef = useRef<THREE.Group | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);

  const spec = getQualitySpec(qualityTier);

  // Adaptive slow-frame accumulator (runs entirely in mutable refs — zero React re-renders)
  const perfStatsRef = useRef({
    elapsedSec: 0,
    frameCount: 0,
    degraded: false,
  });

  // Procedural geometries & end-cap coordinates
  const geometryBundle = useMemo(() => {
    // 1. Sculptural 3D "S" Curve
    const sPoints = [
      new THREE.Vector3(0.68, 0.88, 0.08),
      new THREE.Vector3(0.46, 1.14, 0.14),
      new THREE.Vector3(-0.08, 1.2, 0.18),
      new THREE.Vector3(-0.62, 0.94, 0.12),
      new THREE.Vector3(-0.68, 0.44, 0.08),
      new THREE.Vector3(-0.28, 0.12, 0.22),
      new THREE.Vector3(0.28, -0.12, 0.24),
      new THREE.Vector3(0.7, -0.46, 0.12),
      new THREE.Vector3(0.62, -0.96, 0.06),
      new THREE.Vector3(0.06, -1.2, 0.02),
      new THREE.Vector3(-0.5, -1.12, -0.02),
      new THREE.Vector3(-0.7, -0.84, -0.06),
    ];

    const sCurve = new THREE.CatmullRomCurve3(sPoints, false, "centripetal", 0.5);
    const tubeRadius = 0.155;
    const sTubeGeometry = new THREE.TubeGeometry(
      sCurve,
      spec.tubeTubularSegments,
      tubeRadius,
      spec.tubeRadialSegments,
      false
    );

    const capGeometry = new THREE.SphereGeometry(
      tubeRadius,
      spec.tubeRadialSegments,
      Math.max(10, Math.round(spec.tubeRadialSegments * 0.75))
    );
    const sStart = sCurve.getPoint(0);
    const sEnd = sCurve.getPoint(1);

    // 2. Interlocking Architectural "T" Crossbar & Vertical Spine (chamfered extrusions)
    const extrudeDepth = 0.2;
    const bevelSize = 0.036;
    const tBarShape = createRoundedRectShape(1.94, 0.22, 0.06);
    const tBarGeometry = new THREE.ExtrudeGeometry(tBarShape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelThickness: bevelSize,
      bevelSize,
      bevelSegments: spec.bevelSegments,
      curveSegments: 8,
    });
    tBarGeometry.center();

    const tStemShape = createRoundedRectShape(0.22, 2.08, 0.06);
    const tStemGeometry = new THREE.ExtrudeGeometry(tStemShape, {
      depth: extrudeDepth,
      bevelEnabled: true,
      bevelThickness: bevelSize,
      bevelSize,
      bevelSegments: spec.bevelSegments,
      curveSegments: 8,
    });
    tStemGeometry.center();

    // 3. Precision Cobalt Framing Ring
    const ringGeometry = new THREE.TorusGeometry(
      1.66,
      0.022,
      spec.tier === "low" ? 10 : 16,
      spec.ringSegments
    );

    return {
      sTubeGeometry,
      capGeometry,
      sStart,
      sEnd,
      tBarGeometry,
      tStemGeometry,
      ringGeometry,
    };
  }, [
    spec.bevelSegments,
    spec.ringSegments,
    spec.tier,
    spec.tubeRadialSegments,
    spec.tubeTubularSegments,
  ]);

  // Procedural brushed-metal texture & PBR materials
  const materialBundle = useMemo(() => {
    const { materials: matCfg, accentColor } = threeSceneConfig;
    const brushedTexture = spec.useBrushedTexture ? createBrushedMetalRoughnessTexture(256) : null;

    const chromeMaterial = spec.usePhysicalMaterial
      ? new THREE.MeshPhysicalMaterial({
          color: matCfg.chromeColor,
          metalness: matCfg.chromeMetalness,
          roughness: matCfg.chromeRoughness,
          ...(brushedTexture ? { roughnessMap: brushedTexture } : {}),
          clearcoat: matCfg.chromeClearcoat,
          clearcoatRoughness: matCfg.chromeClearcoatRoughness,
          envMapIntensity: matCfg.envMapIntensity,
        })
      : new THREE.MeshStandardMaterial({
          color: matCfg.chromeColor,
          metalness: matCfg.chromeMetalness,
          roughness: matCfg.chromeRoughness + 0.04,
          envMapIntensity: matCfg.envMapIntensity,
        });

    const titaniumMaterial = spec.usePhysicalMaterial
      ? new THREE.MeshPhysicalMaterial({
          color: matCfg.titaniumColor,
          metalness: matCfg.titaniumMetalness,
          roughness: matCfg.titaniumRoughness,
          clearcoat: 0.25,
          clearcoatRoughness: 0.22,
          envMapIntensity: matCfg.envMapIntensity * 1.15,
        })
      : new THREE.MeshStandardMaterial({
          color: matCfg.titaniumColor,
          metalness: matCfg.titaniumMetalness,
          roughness: matCfg.titaniumRoughness + 0.04,
          envMapIntensity: matCfg.envMapIntensity,
        });

    const accentRingMaterial = new THREE.MeshStandardMaterial({
      color: accentColor,
      metalness: matCfg.accentRingMetalness,
      roughness: matCfg.accentRingRoughness,
      emissive: accentColor,
      emissiveIntensity: matCfg.accentRingEmissiveIntensity,
      envMapIntensity: matCfg.envMapIntensity,
    });

    return {
      brushedTexture,
      chromeMaterial,
      titaniumMaterial,
      accentRingMaterial,
    };
  }, [spec.useBrushedTexture, spec.usePhysicalMaterial]);

  // Dispose GPU geometries, materials & canvas texture cleanly on unmount or tier change
  useEffect(() => {
    return () => {
      disposeThreeResources([
        geometryBundle.sTubeGeometry,
        geometryBundle.capGeometry,
        geometryBundle.tBarGeometry,
        geometryBundle.tStemGeometry,
        geometryBundle.ringGeometry,
      ]);
    };
  }, [geometryBundle]);

  useEffect(() => {
    return () => {
      disposeThreeResources([
        materialBundle.brushedTexture,
        materialBundle.chromeMaterial,
        materialBundle.titaniumMaterial,
        materialBundle.accentRingMaterial,
      ]);
    };
  }, [materialBundle]);

  // Single unified frame loop (zero React state updates)
  useFrame((state, rawDelta) => {
    const group = rootGroupRef.current;
    if (!group) return;

    // Clamp delta to prevent teleport jumps after tab reactivation
    const delta = Math.min(rawDelta, 0.05);
    const elapsed = state.clock.getElapsedTime();

    // Non-oscillating sustained slow-frame check (only active when not paused)
    if (
      !isPaused &&
      onPerformanceDegrade &&
      !perfStatsRef.current.degraded &&
      qualityTier !== "low"
    ) {
      const stats = perfStatsRef.current;
      stats.elapsedSec += rawDelta;
      stats.frameCount += 1;

      if (stats.elapsedSec >= threeSceneConfig.performance.degradeSampleWindowSec) {
        const avgFrameMs = (stats.elapsedSec / Math.max(1, stats.frameCount)) * 1000;
        if (avgFrameMs > threeSceneConfig.performance.degradeAvgFrameMs) {
          stats.degraded = true;
          onPerformanceDegrade();
        }
        stats.elapsedSec = 0;
        stats.frameCount = 0;
      }
    }

    const { idleMotion, interaction, scrollMotion, camera: camCfg } = threeSceneConfig;
    const motionScale = isPaused ? 0 : spec.idleMotionMultiplier;

    // 1. Idle floating & subtle breathing angular sway
    const idleFloatY =
      Math.sin(elapsed * idleMotion.floatSpeed) * idleMotion.floatAmplitude * motionScale;
    const idleRotY =
      Math.sin(elapsed * idleMotion.swaySpeed) * idleMotion.swayAmplitudeY * motionScale;
    const idleRotX =
      Math.cos(elapsed * idleMotion.swaySpeed * 0.72) * idleMotion.swayAmplitudeX * motionScale;

    // 2. Clamped pointer response (desktop fine pointer only)
    const ptr = pointerRef.current;
    const pointerX = !isTouchPrimary && ptr?.active ? THREE.MathUtils.clamp(ptr.x, -1, 1) : 0;
    const pointerY = !isTouchPrimary && ptr?.active ? THREE.MathUtils.clamp(ptr.y, -1, 1) : 0;
    const pointerRotY = pointerX * interaction.pointerMaxRotY;
    const pointerRotX = -pointerY * interaction.pointerMaxRotX;
    const pointerZ = !isTouchPrimary && ptr?.active ? interaction.pointerDepthShift : 0;

    // 3. Scroll-driven rotation & vertical lift (GSAP ScrollTrigger writes progress 0..1)
    const scrollProgress = THREE.MathUtils.clamp(scrollRef.current?.progress ?? 0.5, 0, 1);
    const centeredScroll = scrollProgress - 0.5;
    const scrollRotY = centeredScroll * scrollMotion.rotationYRange;
    const scrollRotX = centeredScroll * scrollMotion.rotationXRange;
    const scrollY = -centeredScroll * scrollMotion.verticalShift;

    // Frame-rate-independent exponential damping
    const dampAlpha = 1 - Math.exp(-interaction.pointerDamping * delta);

    const targetRotX = -0.06 + idleRotX + pointerRotX + scrollRotX;
    const targetRotY = -0.22 + idleRotY + pointerRotY + scrollRotY;
    const targetPosY = idleFloatY + scrollY;
    const targetPosZ = pointerZ;

    group.rotation.x = THREE.MathUtils.lerp(group.rotation.x, targetRotX, dampAlpha);
    group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, dampAlpha);
    group.position.y = THREE.MathUtils.lerp(group.position.y, targetPosY, dampAlpha);
    group.position.z = THREE.MathUtils.lerp(group.position.z, targetPosZ, dampAlpha);

    // Subtle counter-rotation of the orbital cobalt ring
    if (ringRef.current && !isPaused) {
      ringRef.current.rotation.z += delta * idleMotion.ringOrbitSpeed * motionScale;
    }

    // Responsive camera Z framing + subtle scroll depth (strictly bounded inside frustum)
    const isNarrowViewport = state.size.width < 520;
    const baseCameraZ = isNarrowViewport ? camCfg.mobilePosition[2] : camCfg.position[2];
    const targetCameraZ = baseCameraZ + centeredScroll * scrollMotion.cameraZShift;
    state.camera.position.setZ(
      THREE.MathUtils.lerp(state.camera.position.z, targetCameraZ, dampAlpha)
    );
  });

  return (
    <group ref={rootGroupRef} rotation={[-0.06, -0.22, 0]} scale={1}>
      {/* Interlocking Anodized Titanium "T" Architecture */}
      <mesh
        geometry={geometryBundle.tBarGeometry}
        material={materialBundle.titaniumMaterial}
        position={[0, 1.02, -0.18]}
      />
      <mesh
        geometry={geometryBundle.tStemGeometry}
        material={materialBundle.titaniumMaterial}
        position={[0, -0.04, -0.18]}
      />

      {/* Sculptural Brushed-Chrome "S" Ribbon & Machined End-Caps */}
      <mesh geometry={geometryBundle.sTubeGeometry} material={materialBundle.chromeMaterial} />
      <mesh
        geometry={geometryBundle.capGeometry}
        material={materialBundle.chromeMaterial}
        position={geometryBundle.sStart}
      />
      <mesh
        geometry={geometryBundle.capGeometry}
        material={materialBundle.chromeMaterial}
        position={geometryBundle.sEnd}
      />

      {/* Precision Electric-Blue Framing Ring */}
      <mesh
        ref={ringRef}
        geometry={geometryBundle.ringGeometry}
        material={materialBundle.accentRingMaterial}
        rotation={[0.48, -0.24, 0.36]}
      />
    </group>
  );
}
