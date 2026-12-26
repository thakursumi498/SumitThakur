"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import dynamic from "next/dynamic";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  SURFACE_EFFECT_PRESETS,
  getCachedImageEffectSignals,
  imageEffectsConfig,
  resolveImageEffectPolicy,
} from "@/lib/effects";
import type {
  ImageEffectFallbackBehavior,
  ImageEffectQualityMode,
  ImageEffectSurface,
  ImageEffectVariant,
} from "@/types";
import { cn } from "@/lib/utils";
import { EffectFallback } from "./EffectFallback";
import type { LiquidPointerInput } from "./LiquidImageCanvas";

const LiquidImageCanvas = dynamic(() => import("./LiquidImageCanvas"), {
  ssr: false,
  loading: () => null,
});

export interface DistortionImageProps {
  /** Image source URL (typically resolved from centralized demo/project asset registry) */
  src: string | null;
  /** Descriptive alternative text preserved on the baseline semantic `<Image>` */
  alt: string;
  /** Optional CSS aspect ratio (e.g. "4 / 3", "16 / 10") */
  aspectRatio?: string;
  /** Responsive `sizes` attribute passed to Next.js `<Image>` */
  sizes?: string;
  /** Next.js Image quality */
  quality?: number;
  /** Mark LCP-critical image only */
  priority?: boolean;
  /** Image loading mode */
  loading?: "lazy" | "eager";
  /** Optional blur placeholder data URL */
  blurDataURL?: string;
  /** Object-fit alignment (WebGL cover UV applies when `objectFit === "cover"`) */
  objectFit?: "cover" | "contain";
  /** CSS object-position override (when set, WebGL cover stays disabled to preserve exact crop) */
  objectPosition?: string;
  /** Background matte color shown while loading or on fallback */
  backgroundColor?: string;
  /** Overall hover amplitude multiplier (0..1.5, default 1) */
  hoverIntensity?: number;
  /** Base fluid UV displacement intensity override */
  distortionIntensity?: number;
  /** Pointer tracking responsiveness override */
  pointerSensitivity?: number;
  /** Subtle hover transition duration in seconds */
  transitionDuration?: number;
  /** Effect variant ("none" | "liquid" | "liquid-chromatic" | "editorial-scale") */
  effectVariant?: ImageEffectVariant;
  /** Quality policy ("auto" | "high" | "medium" | "low" | "fallback") */
  qualityMode?: ImageEffectQualityMode;
  /** Fallback visual behavior when WebGL is inactive */
  fallbackBehavior?: ImageEffectFallbackBehavior;
  /** Explicit toggle to enable/disable WebGL enhancement on this instance */
  enableWebGL?: boolean;
  /** Surface config group for centralized kill switches */
  surface?: Exclude<ImageEffectSurface, "caseStudyReveals">;
  /** Target pixel width hint for optimized shader texture download */
  shaderTargetWidthPx?: number;
  /** Decorative image flag (passes `alt=""` inside aria-hidden containers) */
  decorative?: boolean;
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  fallbackBadge?: string;
  onImageLoad?: () => void;
  className?: string;
}

/**
 * Reusable interactive project image component (Phase 8.2 Section 04).
 *
 * Architectural contract:
 * 1. Renders standard optimized Next.js `<Image>` via `<EffectFallback>` immediately (zero CLS,
 *    instant paint, 100% accessible `alt`, zero WebGL cost at rest).
 * 2. On fine-pointer WebGL-capable desktop devices (when `enableWebGL` is true, `objectFit === "cover"`,
 *    and `!isReducedMotion`), mounts ONE lightweight `<LiquidImageCanvas>` strictly while hovered
 *    and unmounts/disposes it once the pointer leaves and returns to rest — guaranteeing 0 idle
 *    WebGL contexts across grids and at most 1 active context during hover.
 * 3. Falls back invisibly to crisp CSS hover scale whenever WebGL is unavailable, lost, disabled,
 *    reduced-motion is active, or on touch-first mobile/tablet viewports.
 */
export function DistortionImage({
  src,
  alt,
  aspectRatio,
  sizes,
  quality = 85,
  priority = false,
  loading,
  blurDataURL,
  objectFit = "cover",
  objectPosition,
  backgroundColor,
  hoverIntensity = 1,
  distortionIntensity,
  pointerSensitivity,
  transitionDuration,
  effectVariant,
  qualityMode = imageEffectsConfig.qualityMode,
  fallbackBehavior = "css-hover",
  enableWebGL = true,
  surface = "workGridCards",
  shaderTargetWidthPx = 750,
  decorative = false,
  fallbackTitle,
  fallbackSubtitle,
  fallbackBadge,
  onImageLoad,
  className,
}: DistortionImageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const unmountTimerRef = useRef<number | null>(null);
  const pointerInputRef = useRef<LiquidPointerInput>({
    u: 0.5,
    v: 0.5,
    isHovered: false,
    version: 0,
  });

  const { capabilities, isReducedMotion } = useAnimationContext();
  const [shaderMounted, setShaderMounted] = useState(false);
  const [shaderFailed, setShaderFailed] = useState(false);

  const preset = SURFACE_EFFECT_PRESETS[surface];
  const resolvedVariant = effectVariant ?? preset.variant;
  const resolvedDuration = transitionDuration ?? imageEffectsConfig.hoverDuration;

  const canAttemptWebGL =
    Boolean(src) &&
    enableWebGL &&
    !shaderFailed &&
    !isReducedMotion &&
    capabilities.hasFinePointer &&
    capabilities.canHover &&
    objectFit === "cover" &&
    !objectPosition &&
    resolvedVariant !== "none" &&
    resolvedVariant !== "editorial-scale";

  const clearPendingUnmount = useCallback(() => {
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingUnmount();
    };
  }, [clearPendingUnmount]);

  const updatePointerUv = useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const u = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    // Invert Y to match WebGL UV bottom-left origin
    const v = Math.max(0, Math.min(1, 1 - (clientY - rect.top) / rect.height));
    pointerInputRef.current.u = u;
    pointerInputRef.current.v = v;
    pointerInputRef.current.version += 1;
  }, []);

  const handlePointerEnter = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch" || !canAttemptWebGL) return;

      const signals = getCachedImageEffectSignals(isReducedMotion);
      const policy = resolveImageEffectPolicy(signals, {
        surface,
        variant: resolvedVariant,
        qualityMode,
        enableWebGL,
      });

      if (!policy.useWebGL) return;

      clearPendingUnmount();
      updatePointerUv(event.clientX, event.clientY);
      pointerInputRef.current.isHovered = true;
      setShaderMounted(true);
    },
    [
      canAttemptWebGL,
      isReducedMotion,
      surface,
      resolvedVariant,
      qualityMode,
      enableWebGL,
      clearPendingUnmount,
      updatePointerUv,
    ]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "touch" || !pointerInputRef.current.isHovered) return;
      updatePointerUv(event.clientX, event.clientY);
    },
    [updatePointerUv]
  );

  const handlePointerLeave = useCallback(() => {
    pointerInputRef.current.isHovered = false;
    pointerInputRef.current.version += 1;

    // Guaranteed safety unmount even if canvas settles off-frame or tab switches
    clearPendingUnmount();
    unmountTimerRef.current = window.setTimeout(() => {
      setShaderMounted(false);
      unmountTimerRef.current = null;
    }, 650);
  }, [clearPendingUnmount]);

  const handleSettledLeave = useCallback(() => {
    clearPendingUnmount();
    if (!pointerInputRef.current.isHovered) {
      setShaderMounted(false);
    }
  }, [clearPendingUnmount]);

  const handleShaderFallback = useCallback(() => {
    clearPendingUnmount();
    setShaderFailed(true);
    setShaderMounted(false);
  }, [clearPendingUnmount]);

  // Resolve effective shader parameters only when actively mounting
  const activePolicy =
    shaderMounted && canAttemptWebGL
      ? resolveImageEffectPolicy(getCachedImageEffectSignals(isReducedMotion), {
          surface,
          variant: resolvedVariant,
          qualityMode,
          enableWebGL,
        })
      : null;

  const clampedHoverMultiplier = Math.max(0, Math.min(1.5, hoverIntensity));
  const resolvedDistortion =
    (distortionIntensity ?? preset.distortionIntensity) *
    clampedHoverMultiplier *
    (activePolicy?.distortionScale ?? 1);
  const resolvedVelocity =
    preset.velocityIntensity * clampedHoverMultiplier * (activePolicy?.distortionScale ?? 1);
  const resolvedRgb = activePolicy?.allowChromatic
    ? preset.rgbIntensity * clampedHoverMultiplier
    : 0;
  const resolvedSensitivity = pointerSensitivity ?? preset.pointerSensitivity;

  const frameStyle: CSSProperties = {
    ...(aspectRatio ? { aspectRatio } : {}),
    ["--di-duration" as string]: `${resolvedDuration}s`,
  };

  return (
    <div
      ref={containerRef}
      data-distortion-image=""
      data-effect-variant={resolvedVariant}
      data-effect-fallback={fallbackBehavior}
      data-effect-webgl={shaderMounted && activePolicy?.useWebGL ? "active" : "idle"}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={frameStyle}
      className={cn("distortion-image", className)}
    >
      <EffectFallback
        src={src}
        alt={alt}
        sizes={sizes}
        quality={quality}
        priority={priority}
        loading={loading}
        blurDataURL={blurDataURL}
        objectFit={objectFit}
        objectPosition={objectPosition}
        backgroundColor={backgroundColor}
        decorative={decorative}
        fallbackTitle={fallbackTitle}
        fallbackSubtitle={fallbackSubtitle}
        fallbackBadge={fallbackBadge}
        onImageLoad={onImageLoad}
        imageClassName={
          fallbackBehavior === "css-hover" ? "distortion-image-fallback-img" : undefined
        }
      />

      {shaderMounted && src && activePolicy?.useWebGL ? (
        <LiquidImageCanvas
          src={src}
          pointerRef={pointerInputRef}
          distortionIntensity={resolvedDistortion}
          velocityIntensity={resolvedVelocity}
          rgbIntensity={resolvedRgb}
          pointerSensitivity={resolvedSensitivity}
          dprCap={activePolicy.dprCap}
          targetWidthPx={shaderTargetWidthPx}
          onFallback={handleShaderFallback}
          onSettledLeave={handleSettledLeave}
        />
      ) : null}
    </div>
  );
}
