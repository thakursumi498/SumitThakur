"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH, Pause, Play } from "@/components/ui/Icons";
import { threeSceneConfig } from "@/lib/three/scene-config";
import type { ThreePointerState, ThreeScrollState } from "@/types/three";
import { cn } from "@/lib/utils";
import { PointerInteraction } from "./PointerInteraction";
import { SceneErrorBoundary } from "./SceneErrorBoundary";
import { SceneFallback } from "./SceneFallback";
import { SceneQualityProvider, useSceneQuality } from "./SceneQualityProvider";
import { ScrollSceneController } from "./ScrollSceneController";

/**
 * Dynamically imports Three.js + React Three Fiber purely on the client,
 * keeping WebGL out of SSR and out of the initial above-the-fold homepage bundle.
 */
const DynamicSceneCanvas = dynamic(() => import("./SceneCanvas"), {
  ssr: false,
  loading: () => null,
});

export interface SignatureShowcaseSectionProps {
  /** Override master kill switch (defaults to `threeSceneConfig.enabled`) */
  enabled?: boolean;
  /** When `true` and `enabled === false`, omits the section entirely instead of rendering static artwork */
  omitWhenDisabled?: boolean;
  className?: string;
}

function SignatureShowcaseInner({ className }: { className?: string }) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const monogramTiltRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<ThreePointerState>({ x: 0, y: 0, active: false });
  const scrollRef = useRef<ThreeScrollState>({ progress: 0.5 });

  const {
    qualityTier,
    isTouchPrimary,
    isProbed,
    isPaused,
    togglePause,
    stepDownQuality,
    forceFallback,
  } = useSceneQuality();

  const [hasEnteredProximity, setHasEnteredProximity] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isCanvasReady, setIsCanvasReady] = useState(false);

  const useStudioMonogram =
    threeSceneConfig.fallback.mode === "static-image" &&
    Boolean(threeSceneConfig.fallback.staticImageSrc);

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

  // Proximity observer triggers dynamic chunk load only when approaching the viewport;
  // active visibility observer pauses animation loops completely when offscreen.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") {
      return;
    }

    const proximityObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredProximity(true);
          proximityObserver.disconnect();
        }
      },
      { rootMargin: "280px 0px" }
    );

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsInView(visible);
      },
      { rootMargin: "80px 0px", threshold: 0.01 }
    );

    proximityObserver.observe(section);
    visibilityObserver.observe(section);

    return () => {
      proximityObserver.disconnect();
      visibilityObserver.disconnect();
    };
  }, []);

  const canMountWebGL =
    !useStudioMonogram && isProbed && hasEnteredProximity && qualityTier !== "fallback";
  const showLiveCanvas = canMountWebGL && isCanvasReady;
  const isMonogramInteractive =
    useStudioMonogram && isProbed && qualityTier !== "fallback" && !isPaused;
  const canToggleMotion = useStudioMonogram
    ? qualityTier !== "fallback" && isProbed
    : showLiveCanvas;

  // Lightweight damped 3D perspective tilt + specular light sheen for the bespoke ST monogram render
  useEffect(() => {
    const tiltEl = monogramTiltRef.current;
    const sheenEl = sheenRef.current;
    if (!tiltEl || !useStudioMonogram) return;

    if (!isMonogramInteractive || !isInView || !isTabVisible) {
      if (!isMonogramInteractive) {
        tiltEl.style.transform = "";
        if (sheenEl) {
          sheenEl.style.opacity = "0";
        }
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let curRotX = 0;
    let curRotY = 0;
    let curY = 0;
    let curSheenX = 50;
    let curSheenY = 38;
    let curSheenOpacity = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = now * 0.001;
      const alpha = 1 - Math.exp(-5.5 * dt);

      const ptr = pointerRef.current;
      const px = !isTouchPrimary && ptr.active ? Math.max(-1, Math.min(1, ptr.x)) : 0;
      const py = !isTouchPrimary && ptr.active ? Math.max(-1, Math.min(1, ptr.y)) : 0;

      const scrollProgress = Math.max(0, Math.min(1, scrollRef.current.progress));
      const centeredScroll = scrollProgress - 0.5;

      const idleRotY = Math.sin(elapsed * 0.42) * 1.6;
      const idleRotX = Math.cos(elapsed * 0.34) * 0.9;
      const idleFloatY = Math.sin(elapsed * 0.75) * 4;

      const targetRotY = px * 8.5 + idleRotY;
      const targetRotX = -py * 6.5 + idleRotX;
      const targetY = idleFloatY - centeredScroll * 16;

      curRotX += (targetRotX - curRotX) * alpha;
      curRotY += (targetRotY - curRotY) * alpha;
      curY += (targetY - curY) * alpha;

      tiltEl.style.transform = `perspective(1100px) translate3d(0, ${curY.toFixed(2)}px, 0) rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg) scale(1.045)`;

      if (sheenEl) {
        const targetSheenX =
          !isTouchPrimary && ptr.active ? 50 + px * 38 : 34 + Math.sin(elapsed * 0.5) * 10;
        const targetSheenY =
          !isTouchPrimary && ptr.active ? 50 + py * 34 : 30 + Math.cos(elapsed * 0.4) * 8;
        const targetOpacity = !isTouchPrimary && ptr.active ? 0.55 : 0.16;

        curSheenX += (targetSheenX - curSheenX) * alpha;
        curSheenY += (targetSheenY - curSheenY) * alpha;
        curSheenOpacity += (targetOpacity - curSheenOpacity) * alpha;

        sheenEl.style.setProperty("--sheen-x", `${curSheenX.toFixed(1)}%`);
        sheenEl.style.setProperty("--sheen-y", `${curSheenY.toFixed(1)}%`);
        sheenEl.style.opacity = curSheenOpacity.toFixed(3);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isInView, isMonogramInteractive, isTabVisible, isTouchPrimary, useStudioMonogram]);

  const handleCanvasReady = useCallback(() => {
    setIsCanvasReady(true);
  }, []);

  const handleCanvasFailure = useCallback(() => {
    setIsCanvasReady(false);
    forceFallback();
  }, [forceFallback]);

  const { section: copy } = threeSceneConfig;
  const interactiveEnabled = useStudioMonogram ? isMonogramInteractive : canMountWebGL && !isPaused;

  return (
    <section
      ref={sectionRef}
      id={copy.id}
      data-surface="dark"
      data-signature-showcase=""
      data-three-quality={qualityTier}
      data-three-ready={
        useStudioMonogram
          ? isMonogramInteractive
            ? "true"
            : "false"
          : showLiveCanvas
            ? "true"
            : "false"
      }
      aria-labelledby="signature-showcase-heading"
      className={cn("three-section", className)}
    >
      <ScrollSceneController
        triggerRef={sectionRef}
        scrollRef={scrollRef}
        disabled={!interactiveEnabled}
      />

      <PointerInteraction
        containerRef={stageRef}
        pointerRef={pointerRef}
        disabled={!interactiveEnabled || isTouchPrimary}
      />

      <div className="three-container">
        <div className="three-grid">
          {/* Editorial Context Column (Server-safe instant text, never gated by WebGL) */}
          <div className="three-copy-col">
            <p className="three-eyebrow">{copy.eyebrow}</p>

            <h2 id="signature-showcase-heading" className="three-headline">
              {copy.headline}
            </h2>

            <p className="three-supporting">{copy.supportingCopy}</p>

            <dl className="three-specs">
              {copy.specItems.map((item) => (
                <div key={item.label} className="three-spec-item">
                  <dt className="three-spec-label">{item.label}</dt>
                  <dd className="three-spec-value">{item.value}</dd>
                </div>
              ))}
            </dl>

            <div className="three-actions">
              <TransitionLink
                href="/about"
                transitionTitle="About"
                className="three-link ds-link-underline"
              >
                <span>Engineering philosophy</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>

              {canToggleMotion ? (
                <button
                  type="button"
                  onClick={togglePause}
                  aria-pressed={isPaused}
                  aria-label={isPaused ? "Resume monogram motion" : "Pause monogram motion"}
                  data-three-motion-toggle=""
                  className="three-motion-btn"
                >
                  {isPaused ? (
                    <Play
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  ) : (
                    <Pause
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  )}
                  <span>{isPaused ? "Resume motion" : "Pause motion"}</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Sculptural ST Monogram Stage (Fixed 4:3 proportions -> 0.00 CLS, instant render) */}
          <div ref={stageRef} data-three-stage="" className="three-stage">
            <div className="three-stage-glow" aria-hidden="true" />

            <div ref={monogramTiltRef} className="three-monogram-tilt">
              <SceneFallback
                hiddenBehindCanvas={showLiveCanvas}
                mode={qualityTier === "fallback" ? "static" : "initial"}
              />
            </div>

            {useStudioMonogram ? (
              <div ref={sheenRef} className="three-monogram-sheen" aria-hidden="true" />
            ) : null}

            {canMountWebGL ? (
              <div
                aria-hidden="true"
                className={cn(
                  "three-canvas-layer",
                  showLiveCanvas && "three-canvas-layer--visible"
                )}
              >
                <SceneErrorBoundary onError={handleCanvasFailure}>
                  <DynamicSceneCanvas
                    qualityTier={qualityTier}
                    pointerRef={pointerRef}
                    scrollRef={scrollRef}
                    isInView={isInView}
                    isPaused={isPaused}
                    isTouchPrimary={isTouchPrimary}
                    onReady={handleCanvasReady}
                    onContextLost={handleCanvasFailure}
                    onPerformanceDegrade={stepDownQuality}
                  />
                </SceneErrorBoundary>
              </div>
            ) : null}

            <div className="three-stage-badge" aria-hidden="true">
              <span className="three-stage-dot" />
              <span>
                {useStudioMonogram
                  ? isMonogramInteractive && !isTouchPrimary
                    ? "ST Monogram · Move pointer to inspect"
                    : "Sculptural ST Monogram · Studio Render"
                  : showLiveCanvas
                    ? isTouchPrimary
                      ? "Interactive 3D · Mobile Tier"
                      : "Real-Time WebGL · Move pointer to inspect"
                    : "Sculptural ST Monogram · Static Studio Render"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Homepage Sculptural 3D Creative Interlude (Phase 8.1 Section 07).
 *
 * Positioned intentionally between `HomeIntroduction` (`#FFFFFF`) and `SelectedWork` (`#FFFFFF`),
 * preserving the Dennis Snellenberg fullscreen portrait hero & wireframe globe untouched while
 * introducing an architectural dark Charcoal (`#1C1D20`) 3D focal point.
 */
export function SignatureShowcaseSection({
  enabled = threeSceneConfig.enabled,
  omitWhenDisabled = false,
  className,
}: SignatureShowcaseSectionProps) {
  if (!enabled && omitWhenDisabled) {
    return null;
  }

  return (
    <SceneQualityProvider enabled={enabled}>
      <SignatureShowcaseInner className={className} />
    </SceneQualityProvider>
  );
}
