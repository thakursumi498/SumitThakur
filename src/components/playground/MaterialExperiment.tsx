"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ICON_STROKE_WIDTH, Pause, Play, RotateCcw } from "@/components/ui/Icons";
import { getCachedImageEffectSignals } from "@/lib/effects";
import { featureFlags } from "@/lib/interactions/feature-flags";

const MaterialStudioCanvas = dynamic(() => import("./MaterialStudioCanvas"), {
  ssr: false,
  loading: () => null,
});

const ACCENT_SWATCHES = [
  { id: "electric-blue", label: "Electric Blue", hex: "#455CE9" },
  { id: "neutral-grey", label: "Titanium", hex: "#999D9E" },
  { id: "warm-silver", label: "Platinum", hex: "#D6DAE3" },
] as const;

export interface MaterialExperimentProps {
  /** Controlled by PlaygroundGrid so at most ONE WebGL experiment is live at a time */
  isActive: boolean;
  onActivate: () => void;
  onDeactivate: () => void;
}

/**
 * Experiment 03 — Interactive 3D Material Studio (Phase 8.4 Section 19).
 *
 * Reuses the portfolio's WebGL capability detection & disposal utilities, lazy-loads on
 * explicit user activation, and provides a crisp static studio render fallback when WebGL
 * is unavailable or reduced motion is enabled.
 */
export function MaterialExperiment({
  isActive,
  onActivate,
  onDeactivate,
}: MaterialExperimentProps) {
  const { isReducedMotion } = useAnimationContext();
  const [metalness, setMetalness] = useState(0.85);
  const [roughness, setRoughness] = useState(0.25);
  const [rotationSpeed, setRotationSpeed] = useState(0.8);
  const [accentColor, setAccentColor] = useState<string>("#455CE9");
  const [isPaused, setIsPaused] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);

  const handleFallback = useCallback(() => {
    setWebglFailed(true);
  }, []);

  const handleLaunch = useCallback(() => {
    const signals = getCachedImageEffectSignals(isReducedMotion);
    if (!featureFlags.webglEnabled || !signals.webglSupported || isReducedMotion) {
      setWebglFailed(true);
      return;
    }
    setWebglFailed(false);
    onActivate();
  }, [isReducedMotion, onActivate]);

  const handleReset = useCallback(() => {
    setMetalness(0.85);
    setRoughness(0.24);
    setRotationSpeed(0.8);
    setAccentColor("#455CE9");
    setIsPaused(false);
  }, []);

  const showLiveWebGL = isActive && !webglFailed && !isReducedMotion && featureFlags.webglEnabled;

  return (
    <div data-experiment-stage="interactive-material" className="pg-exp-body">
      <div className="pg-material-stage">
        {showLiveWebGL ? (
          <MaterialStudioCanvas
            metalness={metalness}
            roughness={roughness}
            rotationSpeed={rotationSpeed}
            accentColor={accentColor}
            isPaused={isPaused}
            onFallback={handleFallback}
          />
        ) : (
          <div className="pg-material-fallback">
            <svg
              width="120"
              height="120"
              viewBox="0 0 120 120"
              fill="none"
              aria-hidden="true"
              className="opacity-85"
            >
              <circle
                cx="60"
                cy="60"
                r="44"
                stroke={accentColor}
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle cx="60" cy="60" r="26" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />
              <ellipse
                cx="60"
                cy="60"
                rx="44"
                ry="18"
                stroke="#FFFFFF"
                strokeWidth="1.2"
                opacity="0.45"
              />
            </svg>
            <p className="pg-fallback-note">
              {webglFailed || isReducedMotion || !featureFlags.webglEnabled
                ? "Static preview active (Reduced motion or WebGL unavailable)"
                : "Lazy-loaded WebGL studio — activate on demand to keep GPU idle"}
            </p>
            {!isReducedMotion && featureFlags.webglEnabled && !webglFailed ? (
              <button type="button" onClick={handleLaunch} className="pg-launch-btn">
                Launch 3D Studio
              </button>
            ) : null}
          </div>
        )}
      </div>

      <div className="pg-controls-row">
        <label className="pg-slider-label">
          <span>Metalness ({metalness.toFixed(2)})</span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={metalness}
            onChange={(e) => setMetalness(Number(e.target.value))}
            className="pg-slider"
          />
        </label>

        <label className="pg-slider-label">
          <span>Roughness ({roughness.toFixed(2)})</span>
          <input
            type="range"
            min={0.05}
            max={0.85}
            step={0.05}
            value={roughness}
            onChange={(e) => setRoughness(Number(e.target.value))}
            className="pg-slider"
          />
        </label>

        <label className="pg-slider-label">
          <span>Spin ({rotationSpeed.toFixed(1)}×)</span>
          <input
            type="range"
            min={0}
            max={1.5}
            step={0.1}
            value={rotationSpeed}
            onChange={(e) => setRotationSpeed(Number(e.target.value))}
            className="pg-slider"
          />
        </label>

        <div className="pg-swatches" role="group" aria-label="Accent light color">
          {ACCENT_SWATCHES.map((swatch) => (
            <button
              key={swatch.id}
              type="button"
              onClick={() => setAccentColor(swatch.hex)}
              aria-label={`Set accent light to ${swatch.label}`}
              aria-pressed={accentColor === swatch.hex}
              className="pg-swatch"
              style={{ backgroundColor: swatch.hex }}
            />
          ))}
        </div>

        <div className="pg-btn-pair">
          {showLiveWebGL ? (
            <>
              <button
                type="button"
                onClick={() => setIsPaused((p) => !p)}
                aria-pressed={isPaused}
                className="pg-action-btn"
              >
                {isPaused ? (
                  <Play
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                ) : (
                  <Pause
                    className="h-3.5 w-3.5"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                )}
                <span>{isPaused ? "Resume" : "Pause"}</span>
              </button>
              <button type="button" onClick={onDeactivate} className="pg-action-btn">
                Stop GPU
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset material parameters"
            className="pg-icon-reset"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
