"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { disposeThreeResources } from "@/lib/three/asset-loader";

export interface MaterialStudioCanvasProps {
  metalness: number;
  roughness: number;
  rotationSpeed: number;
  accentColor: string;
  isPaused: boolean;
  onFallback: () => void;
}

/**
 * Lightweight, direct Three.js PBR material exploration canvas (Phase 8.4 Section 19).
 *
 * - Mounted ONLY when the user explicitly activates Experiment 03 (zero initial load cost).
 * - Uses `performance.now()` (zero `THREE.Clock` deprecation warning), pauses when hidden
 *   or paused, and releases GPU geometry, material, renderer, and WebGL context on unmount.
 */
export default function MaterialStudioCanvas({
  metalness,
  roughness,
  rotationSpeed,
  accentColor,
  isPaused,
  onFallback,
}: MaterialStudioCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef({
    metalness,
    roughness,
    rotationSpeed,
    accentColor,
    isPaused,
  });
  const onFallbackRef = useRef(onFallback);
  const syncRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = { metalness, roughness, rotationSpeed, accentColor, isPaused };
    syncRenderRef.current?.();
  }, [metalness, roughness, rotationSpeed, accentColor, isPaused]);

  useEffect(() => {
    onFallbackRef.current = onFallback;
  }, [onFallback]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let geometry: THREE.TorusKnotGeometry | null = null;
    let ringGeometry: THREE.TorusGeometry | null = null;
    let material: THREE.MeshPhysicalMaterial | null = null;
    let ringMaterial: THREE.MeshStandardMaterial | null = null;
    let rafId: number | null = null;
    let disposed = false;
    let isVisible = true;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

      const rect = host.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setSize(width, height, false);

      const canvas = renderer.domElement;
      canvas.className = "pg-material-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.setAttribute("role", "presentation");
      canvas.tabIndex = -1;
      host.appendChild(canvas);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 40);
      camera.position.set(0, 0.15, 4.6);

      const keyLight = new THREE.DirectionalLight("#FFFFFF", 2.4);
      keyLight.position.set(4, 5, 4);
      scene.add(keyLight);

      const rimLight = new THREE.PointLight(stateRef.current.accentColor, 4.2, 16);
      rimLight.position.set(-3.2, -1.8, 2.8);
      scene.add(rimLight);

      const fillLight = new THREE.HemisphereLight("#E8ECFF", "#141518", 1.1);
      scene.add(fillLight);

      geometry = new THREE.TorusKnotGeometry(0.92, 0.28, 128, 24, 2, 3);
      material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#C7CCD6"),
        metalness: stateRef.current.metalness,
        roughness: stateRef.current.roughness,
        clearcoat: 0.45,
        clearcoatRoughness: 0.18,
      });

      const knot = new THREE.Mesh(geometry, material);
      scene.add(knot);

      ringGeometry = new THREE.TorusGeometry(1.62, 0.018, 16, 96);
      ringMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(stateRef.current.accentColor),
        emissive: new THREE.Color(stateRef.current.accentColor),
        emissiveIntensity: 0.7,
        metalness: 0.6,
        roughness: 0.25,
      });
      const halo = new THREE.Mesh(ringGeometry, ringMaterial);
      halo.rotation.x = Math.PI * 0.36;
      scene.add(halo);

      const stopLoop = () => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      const applyLiveUniforms = () => {
        if (!material || !ringMaterial) return;
        const live = stateRef.current;
        material.metalness = live.metalness;
        material.roughness = live.roughness;
        rimLight.color.set(live.accentColor);
        ringMaterial.color.set(live.accentColor);
        ringMaterial.emissive.set(live.accentColor);
      };

      const canRunLoop = () =>
        !disposed && isVisible && !document.hidden && !stateRef.current.isPaused;

      let lastTime = performance.now();
      const renderLoop = (now: number) => {
        rafId = null;
        if (!canRunLoop() || !renderer) return;

        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        applyLiveUniforms();
        const speed = stateRef.current.rotationSpeed;
        knot.rotation.y += dt * 0.55 * speed;
        knot.rotation.x += dt * 0.24 * speed;
        halo.rotation.z -= dt * 0.28 * speed;

        renderer.render(scene, camera);
        rafId = requestAnimationFrame(renderLoop);
      };

      const syncRender = () => {
        if (disposed || !renderer) return;
        applyLiveUniforms();
        if (!document.hidden && isVisible) {
          renderer.render(scene, camera);
        }
        if (canRunLoop()) {
          if (rafId === null) {
            lastTime = performance.now();
            rafId = requestAnimationFrame(renderLoop);
          }
        } else {
          stopLoop();
        }
      };

      syncRenderRef.current = syncRender;

      const handleContextLost = (event: Event) => {
        event.preventDefault();
        disposed = true;
        stopLoop();
        onFallbackRef.current();
      };
      canvas.addEventListener("webglcontextlost", handleContextLost, false);

      const handleVisibility = () => {
        syncRender();
      };
      document.addEventListener("visibilitychange", handleVisibility);

      const intersectionObserver =
        typeof IntersectionObserver !== "undefined"
          ? new IntersectionObserver(
              (entries) => {
                isVisible = entries.some((entry) => entry.isIntersecting);
                syncRender();
              },
              { threshold: 0.02 }
            )
          : null;
      intersectionObserver?.observe(host);

      const resizeObserver =
        typeof ResizeObserver !== "undefined"
          ? new ResizeObserver((entries) => {
              if (disposed || !renderer) return;
              const entry = entries[0];
              if (!entry) return;
              const w = Math.max(1, Math.round(entry.contentRect.width));
              const h = Math.max(1, Math.round(entry.contentRect.height));
              renderer.setSize(w, h, false);
              camera.aspect = w / h;
              camera.updateProjectionMatrix();
              if (!document.hidden && isVisible) {
                renderer.render(scene, camera);
              }
            })
          : null;
      resizeObserver?.observe(host);

      syncRender();

      return () => {
        disposed = true;
        syncRenderRef.current = null;
        stopLoop();
        document.removeEventListener("visibilitychange", handleVisibility);
        intersectionObserver?.disconnect();
        resizeObserver?.disconnect();
        canvas.removeEventListener("webglcontextlost", handleContextLost);
        disposeThreeResources([geometry, ringGeometry, material, ringMaterial]);
        try {
          const gl = renderer?.getContext();
          renderer?.dispose();
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
          // Best-effort cleanup
        }
        if (canvas.parentNode === host) {
          host.removeChild(canvas);
        }
      };
    } catch {
      disposeThreeResources([geometry, ringGeometry, material, ringMaterial]);
      try {
        renderer?.dispose();
      } catch {
        // ignore
      }
      onFallbackRef.current();
      return undefined;
    }
  }, []);

  return <div ref={hostRef} aria-hidden="true" className="pg-material-host" />;
}
