"use client";

import { useCallback, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { DistortionImage } from "@/components/effects";
import { ICON_STROKE_WIDTH, RotateCcw } from "@/components/ui/Icons";
import { featureFlags } from "@/lib/interactions/feature-flags";
import type { ImageEffectVariant } from "@/types";

export interface DistortionExperimentProps {
  /** Approved preview images resolved on the server from the centralized asset registry */
  sampleImages: readonly {
    readonly id: string;
    readonly label: string;
    readonly src: string;
    readonly alt: string;
  }[];
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}

const VARIANTS: readonly { readonly id: ImageEffectVariant; readonly label: string }[] = [
  { id: "liquid", label: "Liquid" },
  { id: "liquid-chromatic", label: "Chromatic" },
  { id: "editorial-scale", label: "CSS Scale" },
];

/**
 * Experiment 04 — Controlled GLSL Image Distortion Sandbox (Phase 8.4 Section 20).
 *
 * Directly reuses Phase 8.2's `<DistortionImage>` with strictly bounded distortion intensity
 * (`0.006`–`0.030`), approved portfolio visuals, and instant standard `<Image>` fallback.
 */
export function DistortionExperiment({
  sampleImages,
  isActive,
  onActivate,
  onDeactivate,
}: DistortionExperimentProps) {
  const { isReducedMotion } = useAnimationContext();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [variant, setVariant] = useState<ImageEffectVariant>("liquid-chromatic");
  const [intensity, setIntensity] = useState(0.018);

  const sample = sampleImages[selectedIdx] ?? sampleImages[0];
  const canUseWebGL = isActive && !isReducedMotion && featureFlags.webglEnabled;
  const intensityUnits = Math.round(intensity * 1000);

  const handleReset = useCallback(() => {
    setSelectedIdx(0);
    setVariant("liquid-chromatic");
    setIntensity(0.018);
  }, []);

  if (!sample) return null;

  return (
    <div data-experiment-stage="image-distortion" className="pg-exp-body">
      <div className="pg-distortion-stage">
        <DistortionImage
          src={sample.src}
          alt={sample.alt}
          aspectRatio="16 / 10"
          sizes="(max-width: 768px) 92vw, 600px"
          effectVariant={variant}
          distortionIntensity={intensity}
          enableWebGL={canUseWebGL}
          fallbackBehavior="css-hover"
          surface="workGridCards"
          shaderTargetWidthPx={750}
        />
        <span className="pg-stage-hint pg-stage-hint--dark" aria-hidden="true">
          {canUseWebGL
            ? "WebGL Shader Active — Hover image to ripple"
            : isReducedMotion
              ? "Standard image (Reduced motion)"
              : "Standard <Image> baseline — activate shader below"}
        </span>
      </div>

      <div className="pg-controls-row">
        <div className="pg-segmented" role="group" aria-label="Shader effect variant">
          {VARIANTS.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={variant === v.id}
              onClick={() => setVariant(v.id)}
              className="pg-seg-btn"
            >
              {v.label}
            </button>
          ))}
        </div>

        <label className="pg-slider-label">
          <span>Intensity ({intensityUnits})</span>
          <input
            type="range"
            min={6}
            max={30}
            step={2}
            value={intensityUnits}
            aria-valuetext={`${intensityUnits} intensity`}
            onChange={(e) => setIntensity(Number(e.target.value) / 1000)}
            className="pg-slider"
          />
        </label>

        <div className="pg-btn-pair">
          {sampleImages.length > 1 ? (
            <button
              type="button"
              onClick={() => setSelectedIdx((i) => (i + 1) % sampleImages.length)}
              className="pg-action-btn"
            >
              Swap image
            </button>
          ) : null}

          <button
            type="button"
            aria-pressed={canUseWebGL}
            disabled={isReducedMotion || !featureFlags.webglEnabled}
            onClick={() => (isActive ? onDeactivate() : onActivate())}
            className="pg-action-btn"
          >
            {canUseWebGL ? "Shader: On" : "Enable Shader"}
          </button>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset distortion settings"
            className="pg-icon-reset"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
