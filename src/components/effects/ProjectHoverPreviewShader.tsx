"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap, subscribePointerSnapshot } from "@/lib/animations";
import {
  SURFACE_EFFECT_PRESETS,
  ShaderTextureCache,
  createAsyncRequestGuard,
  createImageTransitionMaterial,
  createNeutralFallbackTexture,
  createPointerVelocityTracker,
  imageEffectsConfig,
  type ImageTransitionUniforms,
} from "@/lib/effects";
import { disposeThreeResources } from "@/lib/three/asset-loader";

export interface ProjectHoverPreviewShaderProps {
  /** Currently active preview image source URL (null when no project is hovered) */
  activeSrc: string | null;
  /** Currently active project index used to derive directional transition polarity */
  activeIndex: number;
  /** Whether the floating preview window is visible */
  isVisible: boolean;
  /** Fixed preview width in CSS pixels */
  widthPx: number;
  /** Fixed preview height in CSS pixels */
  heightPx: number;
  /** Whether transient RGB chromatic aberration is permitted by device quality policy */
  allowChromatic: boolean;
  /** Maximum DPR cap from Phase 8.1/8.2 quality policy */
  dprCap: number;
  /** Distortion scaling factor from quality tier */
  distortionScale: number;
  /** Callback fired when an image-to-image transition finishes */
  onTransitionComplete?: () => void;
  /** Callback fired on WebGL init failure or context loss so CSS reel fallback stays visible */
  onFallback: () => void;
}

/**
 * Single shared WebGL shader renderer mounted inside `ProjectPreviewProvider` (Phase 8.2
 * Sections 09–12, 14–15, 21–24).
 *
 * Architectural guarantees:
 * - Shares ONE `THREE.WebGLRenderer`, ONE `ShaderTextureCache` (bounded LRU max 10 entries),
 *   and ONE `PlaneGeometry(2, 2)` quad across ALL projects on Homepage Selected Work or `/work` List View.
 * - Uses monotonic async request tokens (`createAsyncRequestGuard`) so rapid zig-zag hovering
 *   NEVER swaps in a stale texture or flashes blank frames.
 * - Synchronizes `uProgress` via GSAP (`overwrite: "auto"`) with directional wave displacement,
 *   pointer velocity impulse, and restrained transient mid-transition RGB chromatic accent.
 * - Completely pauses its `rAF` loop whenever `!isVisible` and settled (`0%` idle GPU usage).
 * - Remains `opacity: 0` until the first real texture renders cleanly, keeping the DOM
 *   `ProjectPreviewImage` reel immediately visible underneath as a zero-flash fallback.
 */
export default function ProjectHoverPreviewShader({
  activeSrc,
  activeIndex,
  isVisible,
  widthPx,
  heightPx,
  allowChromatic,
  dprCap,
  distortionScale,
  onTransitionComplete,
  onFallback,
}: ProjectHoverPreviewShaderProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  const onFallbackRef = useRef(onFallback);
  const onTransitionCompleteRef = useRef(onTransitionComplete);

  // Runtime engine handle shared cleanly across React effects without re-initializing WebGL
  const engineRef = useRef<{
    renderer: THREE.WebGLRenderer;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    material: THREE.ShaderMaterial;
    uniforms: ImageTransitionUniforms;
    textureCache: ShaderTextureCache;
    requestGuard: ReturnType<typeof createAsyncRequestGuard>;
    tracker: ReturnType<typeof createPointerVelocityTracker>;
    currentSrc: string | null;
    nextSrc: string | null;
    currentIndex: number;
    hasFirstTexture: boolean;
    isVisible: boolean;
    wasVisible: boolean;
    transitionTween: gsap.core.Tween | null;
    isTransitioning: boolean;
    ensureLoop: () => void;
  } | null>(null);

  useEffect(() => {
    onFallbackRef.current = onFallback;
    onTransitionCompleteRef.current = onTransitionComplete;
  }, [onFallback, onTransitionComplete]);

  // Mount ONE WebGL context & shader plane for the lifetime of this preview session
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const preset = SURFACE_EFFECT_PRESETS.hoverPreview;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let camera: THREE.OrthographicCamera | null = null;
    let geometry: THREE.PlaneGeometry | null = null;
    let material: THREE.ShaderMaterial | null = null;
    let uniforms: ImageTransitionUniforms | null = null;
    let placeholderTexture: THREE.DataTexture | null = null;
    const textureCache = new ShaderTextureCache(imageEffectsConfig.textureCacheLimit);
    const requestGuard = createAsyncRequestGuard();

    const tracker = createPointerVelocityTracker({
      sensitivity: preset.pointerSensitivity,
      positionSmoothing: 10,
      hoverSmoothing: 8,
      velocityDecay: 8.5,
      settleEpsilon: 0.002,
    });

    let rafId: number | null = null;
    let disposed = false;
    let lastTimestamp = performance.now();
    let elapsedTime = 0;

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
      renderer.setSize(Math.max(1, widthPx), Math.max(1, heightPx), false);

      const canvas = renderer.domElement;
      canvas.className = "project-preview-shader-canvas";
      canvas.setAttribute("aria-hidden", "true");
      canvas.setAttribute("role", "presentation");
      canvas.tabIndex = -1;
      host.appendChild(canvas);

      scene = new THREE.Scene();
      camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      geometry = new THREE.PlaneGeometry(2, 2);
      placeholderTexture = createNeutralFallbackTexture();

      const bundle = createImageTransitionMaterial({
        currentTexture: placeholderTexture,
        nextTexture: placeholderTexture,
        resolutionWidth: widthPx,
        resolutionHeight: heightPx,
        currentImageWidth: widthPx,
        currentImageHeight: heightPx,
        nextImageWidth: widthPx,
        nextImageHeight: heightPx,
        distortionIntensity: preset.distortionIntensity * distortionScale,
        velocityIntensity: preset.velocityIntensity * distortionScale,
        rgbIntensity: allowChromatic ? preset.rgbIntensity * distortionScale : 0,
        edgeMargin: imageEffectsConfig.edgeMargin,
      });
      material = bundle.material;
      uniforms = bundle.uniforms;

      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);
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

    const renderFrame = (now: number) => {
      rafId = null;
      const engine = engineRef.current;
      if (disposed || !engine) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      elapsedTime += dt;

      const snap = engine.tracker.step(dt);

      if (engine.hasFirstTexture && !document.hidden) {
        engine.uniforms.uPointer.value.set(snap.x, snap.y);
        engine.uniforms.uVelocity.value.set(snap.vx, snap.vy);
        engine.uniforms.uHover.value = snap.hover;
        engine.uniforms.uTime.value = elapsedTime;
        engine.renderer.render(engine.scene, engine.camera);
      }

      const needsAnotherFrame =
        !document.hidden && (engine.isVisible || engine.isTransitioning || !snap.isSettled);

      if (needsAnotherFrame) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const ensureLoop = () => {
      if (disposed || rafId !== null || document.hidden) return;
      lastTimestamp = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    engineRef.current = {
      renderer,
      scene,
      camera,
      material,
      uniforms,
      textureCache,
      requestGuard,
      tracker,
      currentSrc: null,
      nextSrc: null,
      currentIndex: -1,
      hasFirstTexture: false,
      isVisible: false,
      wasVisible: false,
      transitionTween: null,
      isTransitioning: false,
      ensureLoop,
    };

    // Feed damped global pointer velocity without any React re-renders
    let prevPointerX: number | null = null;
    let prevPointerY: number | null = null;
    const unsubscribePointer = subscribePointerSnapshot((snap) => {
      const engine = engineRef.current;
      if (!engine || !engine.isVisible || !snap.hasMoved || snap.isTouchInput) {
        prevPointerX = null;
        prevPointerY = null;
        return;
      }
      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      if (prevPointerX !== null && prevPointerY !== null) {
        const dxNorm = ((snap.x - prevPointerX) / vw) * 14;
        // Flip Y for WebGL coordinates
        const dyNorm = -((snap.y - prevPointerY) / vh) * 14;
        engine.tracker.addImpulse(dxNorm, dyNorm);
      }
      prevPointerX = snap.x;
      prevPointerY = snap.y;
      engine.tracker.setPointer(snap.x / vw, 1 - snap.y / vh);
      engine.ensureLoop();
    });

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

    const handleVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else if (engineRef.current?.isVisible) {
        ensureLoop();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      disposed = true;
      const engine = engineRef.current;
      engineRef.current = null;

      if (engine?.transitionTween) {
        engine.transitionTween.kill();
      }
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      requestGuard.invalidate();
      unsubscribePointer();
      document.removeEventListener("visibilitychange", handleVisibility);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      textureCache.disposeAll();
      disposeThreeResources([geometry, material, placeholderTexture]);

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
  }, [widthPx, heightPx, allowChromatic, dprCap, distortionScale]);

  // Synchronize visibility & active project texture transitions safely
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;

    const isFreshEntrance = isVisible && !engine.wasVisible;
    engine.isVisible = isVisible;
    engine.wasVisible = isVisible;
    engine.tracker.setHovered(isVisible);

    if (!isVisible || !activeSrc) {
      // Cancel any pending stale loads when leaving the list or clearing filters
      engine.requestGuard.invalidate();
      if (engine.transitionTween) {
        engine.transitionTween.kill();
        engine.transitionTween = null;
        engine.isTransitioning = false;
      }
      engine.ensureLoop();
      return;
    }

    // Already showing this exact project texture
    if (engine.currentSrc === activeSrc && !engine.isTransitioning) {
      if (hostRef.current && engine.hasFirstTexture) {
        hostRef.current.dataset.shaderReady = "true";
      }
      engine.ensureLoop();
      return;
    }

    // On a fresh entrance to an uncached project, yield cleanly to the underlying DOM reel
    // until the new GPU texture renders frame 0 so a previous project never flashes.
    if (
      isFreshEntrance &&
      engine.currentSrc !== activeSrc &&
      !engine.textureCache.getCached(activeSrc) &&
      hostRef.current
    ) {
      hostRef.current.dataset.shaderReady = "false";
    }

    const token = engine.requestGuard.next();
    const direction =
      engine.currentIndex >= 0 && activeIndex >= 0 && activeIndex < engine.currentIndex ? -1 : 1;

    void engine.textureCache.load(activeSrc, Math.max(widthPx * 2, 640)).then((loaded) => {
      const liveEngine = engineRef.current;
      if (!liveEngine || !liveEngine.requestGuard.isCurrent(token) || !liveEngine.isVisible) {
        return;
      }
      if (!loaded) {
        // Keep underlying DOM ProjectPreviewImage cleanly visible
        if (hostRef.current) {
          hostRef.current.dataset.shaderReady = "false";
        }
        return;
      }

      const prevSrc = liveEngine.currentSrc;
      const prevNextSrc = liveEngine.nextSrc;
      const uniforms = liveEngine.uniforms;

      // Fresh entrance (or first-ever loaded texture): snap cleanly with zero stale flash
      if (!liveEngine.hasFirstTexture || !prevSrc || isFreshEntrance) {
        if (liveEngine.transitionTween) {
          liveEngine.transitionTween.kill();
          liveEngine.transitionTween = null;
        }
        if (prevSrc && prevSrc !== loaded.src) {
          liveEngine.textureCache.release(prevSrc);
        }
        if (prevNextSrc && prevNextSrc !== loaded.src) {
          liveEngine.textureCache.release(prevNextSrc);
        }
        liveEngine.textureCache.pin(loaded.src);
        uniforms.uTextureCurrent.value = loaded.texture;
        uniforms.uTextureNext.value = loaded.texture;
        uniforms.uCurrentImageResolution.value.set(loaded.width, loaded.height);
        uniforms.uNextImageResolution.value.set(loaded.width, loaded.height);
        uniforms.uProgress.value = 0;

        liveEngine.currentSrc = loaded.src;
        liveEngine.nextSrc = null;
        liveEngine.currentIndex = activeIndex;
        liveEngine.hasFirstTexture = true;
        liveEngine.isTransitioning = false;

        liveEngine.renderer.render(liveEngine.scene, liveEngine.camera);
        if (hostRef.current) {
          hostRef.current.dataset.shaderReady = "true";
        }
        liveEngine.ensureLoop();
        onTransitionCompleteRef.current?.();
        return;
      }

      // If an earlier transition was mid-flight, settle its completed target into current first
      if (liveEngine.transitionTween) {
        liveEngine.transitionTween.kill();
        liveEngine.transitionTween = null;
        if (prevNextSrc && uniforms.uProgress.value >= 0.45) {
          const midCached = liveEngine.textureCache.getCached(prevNextSrc);
          if (midCached) {
            if (prevSrc && prevSrc !== midCached.src) {
              liveEngine.textureCache.release(prevSrc);
            }
            uniforms.uTextureCurrent.value = midCached.texture;
            uniforms.uCurrentImageResolution.value.set(midCached.width, midCached.height);
            liveEngine.currentSrc = midCached.src;
          }
        } else if (prevNextSrc && prevNextSrc !== liveEngine.currentSrc) {
          liveEngine.textureCache.release(prevNextSrc);
        }
      }

      if (liveEngine.currentSrc === loaded.src) {
        liveEngine.nextSrc = null;
        liveEngine.currentIndex = activeIndex;
        liveEngine.isTransitioning = false;
        uniforms.uProgress.value = 0;
        liveEngine.ensureLoop();
        onTransitionCompleteRef.current?.();
        return;
      }

      const outgoingSrc = liveEngine.currentSrc;
      liveEngine.textureCache.pin(loaded.src);
      liveEngine.nextSrc = loaded.src;
      liveEngine.currentIndex = activeIndex;
      liveEngine.isTransitioning = true;

      uniforms.uTextureNext.value = loaded.texture;
      uniforms.uNextImageResolution.value.set(loaded.width, loaded.height);
      uniforms.uDirection.value = direction;
      uniforms.uProgress.value = 0;

      const tweenState = { progress: 0 };
      liveEngine.transitionTween = gsap.to(tweenState, {
        progress: 1,
        duration: imageEffectsConfig.transitionDuration,
        ease: "power3.inOut",
        overwrite: "auto",
        onUpdate: () => {
          const activeEngine = engineRef.current;
          if (!activeEngine) return;
          activeEngine.uniforms.uProgress.value = tweenState.progress;
          activeEngine.ensureLoop();
        },
        onComplete: () => {
          const activeEngine = engineRef.current;
          if (!activeEngine) return;
          activeEngine.uniforms.uTextureCurrent.value = loaded.texture;
          activeEngine.uniforms.uCurrentImageResolution.value.set(loaded.width, loaded.height);
          activeEngine.uniforms.uProgress.value = 0;

          if (outgoingSrc && outgoingSrc !== loaded.src) {
            activeEngine.textureCache.release(outgoingSrc);
          }

          activeEngine.currentSrc = loaded.src;
          activeEngine.nextSrc = null;
          activeEngine.isTransitioning = false;
          activeEngine.transitionTween = null;
          activeEngine.ensureLoop();
          onTransitionCompleteRef.current?.();
        },
      });

      liveEngine.ensureLoop();
    });
  }, [activeSrc, activeIndex, isVisible, widthPx]);

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      data-preview-shader-layer=""
      data-shader-ready="false"
      className="project-preview-shader-layer"
    />
  );
}
