"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ShaderTextureCache,
  createAsyncRequestGuard,
  createImageDistortionMaterial,
  createNeutralFallbackTexture,
  createPointerVelocityTracker,
  imageEffectsConfig,
  type ImageDistortionUniforms,
} from "@/lib/effects";
import { disposeThreeResources } from "@/lib/three/asset-loader";

export interface LiquidPointerInput {
  /** Normalized UV x in [0..1] */
  u: number;
  /** Normalized UV y in [0..1] (WebGL bottom-up) */
  v: number;
  /** Whether the pointer is currently inside the image frame */
  isHovered: boolean;
  /** Monotonic version incremented whenever pointer moves */
  version: number;
}

export interface LiquidImageCanvasProps {
  src: string;
  pointerRef: React.RefObject<LiquidPointerInput>;
  distortionIntensity: number;
  velocityIntensity: number;
  rgbIntensity: number;
  pointerSensitivity: number;
  dprCap: number;
  targetWidthPx?: number;
  onFallback: () => void;
  onSettledLeave?: () => void;
}

/**
 * Lightweight, single-quad WebGL liquid distortion canvas (Phase 8.2 Sections 05–08).
 *
 * Mounted strictly on active desktop hover by `<DistortionImage>` and disposed automatically
 * once the pointer leaves and the displacement settles back to zero — guaranteeing 0 idle
 * WebGL contexts on grid pages and at most 1 active context during hover.
 */
export default function LiquidImageCanvas({
  src,
  pointerRef,
  distortionIntensity,
  velocityIntensity,
  rgbIntensity,
  pointerSensitivity,
  dprCap,
  targetWidthPx = 750,
  onFallback,
  onSettledLeave,
}: LiquidImageCanvasProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [isReady, setIsReady] = useState(false);

  const onFallbackRef = useRef(onFallback);
  const onSettledLeaveRef = useRef(onSettledLeave);

  useEffect(() => {
    onFallbackRef.current = onFallback;
    onSettledLeaveRef.current = onSettledLeave;
  }, [onFallback, onSettledLeave]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !src) return;

    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let uniforms: ImageDistortionUniforms | null = null;
    let placeholderTexture: THREE.DataTexture | null = null;
    const textureCache = new ShaderTextureCache(2);
    const requestGuard = createAsyncRequestGuard();

    let rafId: number | null = null;
    let disposed = false;
    let hasLoadedTexture = false;
    let hasTriggeredSettledLeave = false;
    let lastTimestamp = performance.now();
    let elapsedTime = 0;
    let lastPointerVersion = -1;

    const tracker = createPointerVelocityTracker({
      sensitivity: pointerSensitivity,
      hoverSmoothing: 8.5,
      positionSmoothing: 12,
      velocityDecay: 9,
      settleEpsilon: 0.002,
    });

    const initialInput = pointerRef.current;
    if (initialInput) {
      tracker.snapPointer(initialInput.u, initialInput.v);
      tracker.setHovered(initialInput.isHovered);
      lastPointerVersion = initialInput.version;
    }

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "high-performance",
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.NoToneMapping;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));

      const rect = host.getBoundingClientRect();
      const width = Math.max(1, Math.round(rect.width));
      const height = Math.max(1, Math.round(rect.height));
      renderer.setSize(width, height, false);

      const canvas = renderer.domElement;
      canvas.className = "distortion-image-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.setAttribute("role", "presentation");
      canvas.tabIndex = -1;
      host.appendChild(canvas);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      geometry = new THREE.PlaneGeometry(2, 2);
      placeholderTexture = createNeutralFallbackTexture();

      const bundle = createImageDistortionMaterial({
        texture: placeholderTexture,
        resolutionWidth: width,
        resolutionHeight: height,
        imageWidth: width,
        imageHeight: height,
        distortionIntensity,
        velocityIntensity,
        rgbIntensity,
        edgeMargin: imageEffectsConfig.edgeMargin,
      });
      material = bundle.material;
      uniforms = bundle.uniforms;

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // Verify shader compilation cleanly before revealing canvas
      renderer.compile(scene, camera);
    } catch {
      textureCache.disposeAll();
      disposeThreeResources([geometry, material, placeholderTexture]);
      if (renderer) {
        try {
          renderer.dispose();
        } catch {
          // ignore
        }
      }
      onFallbackRef.current();
      return;
    }

    const canvas = renderer.domElement;
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      disposed = true;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      onFallbackRef.current();
    };
    canvas.addEventListener("webglcontextlost", handleContextLost, false);

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver((entries) => {
            if (disposed || !renderer || !uniforms) return;
            const entry = entries[0];
            if (!entry) return;
            const nextW = Math.max(1, Math.round(entry.contentRect.width));
            const nextH = Math.max(1, Math.round(entry.contentRect.height));
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
            renderer.setSize(nextW, nextH, false);
            uniforms.uResolution.value.set(nextW, nextH);
          })
        : null;
    resizeObserver?.observe(host);

    const renderFrame = (now: number) => {
      rafId = null;
      if (disposed || !renderer || !scene || !camera || !uniforms) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      elapsedTime += dt;

      const input = pointerRef.current;
      if (input) {
        tracker.setHovered(input.isHovered);
        if (input.version !== lastPointerVersion) {
          tracker.setPointer(input.u, input.v);
          lastPointerVersion = input.version;
        }
      }

      const snap = tracker.step(dt);

      if (hasLoadedTexture && !document.hidden) {
        uniforms.uPointer.value.set(snap.x, snap.y);
        uniforms.uVelocity.value.set(snap.vx, snap.vy);
        uniforms.uHover.value = snap.hover;
        uniforms.uTime.value = elapsedTime;
        renderer.render(scene, camera);
      }

      const stillActive = Boolean(input?.isHovered) || !snap.isSettled;
      if (stillActive && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      } else if (!input?.isHovered && snap.isSettled && !hasTriggeredSettledLeave) {
        hasTriggeredSettledLeave = true;
        onSettledLeaveRef.current?.();
      }
    };

    const startLoop = () => {
      if (disposed || rafId !== null || document.hidden) return;
      lastTimestamp = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const token = requestGuard.next();
    void textureCache.load(src, targetWidthPx).then((loaded) => {
      if (
        disposed ||
        !requestGuard.isCurrent(token) ||
        !uniforms ||
        !renderer ||
        !scene ||
        !camera
      ) {
        return;
      }
      if (!loaded) {
        onFallbackRef.current();
        return;
      }

      textureCache.pin(loaded.src);
      uniforms.uTexture.value = loaded.texture;
      uniforms.uImageResolution.value.set(loaded.width, loaded.height);
      hasLoadedTexture = true;

      // Render one synchronous frame before fading canvas in so zero black frames appear
      const snap = tracker.getSnapshot();
      uniforms.uPointer.value.set(snap.x, snap.y);
      uniforms.uVelocity.value.set(snap.vx, snap.vy);
      uniforms.uHover.value = snap.hover;
      renderer.render(scene, camera);
      setIsReady(true);
      startLoop();
    });

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (hasLoadedTexture) {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      disposed = true;
      requestGuard.invalidate();
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      document.removeEventListener("visibilitychange", handleVisibility);
      resizeObserver?.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      textureCache.disposeAll();
      disposeThreeResources([geometry, material, placeholderTexture]);

      if (renderer) {
        try {
          const gl = renderer.getContext();
          renderer.dispose();
          gl?.getExtension("WEBGL_lose_context")?.loseContext();
        } catch {
          // Best-effort cleanup
        }
      }

      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, [
    src,
    pointerRef,
    distortionIntensity,
    velocityIntensity,
    rgbIntensity,
    pointerSensitivity,
    dprCap,
    targetWidthPx,
  ]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-liquid-canvas-ready={isReady ? "true" : "false"}
      className="distortion-image-webgl-layer"
    />
  );
}
