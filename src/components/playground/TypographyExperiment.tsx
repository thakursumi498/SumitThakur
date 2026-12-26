"use client";

import { useCallback, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ICON_STROKE_WIDTH, RotateCcw } from "@/components/ui/Icons";

interface TypePreset {
  readonly id: string;
  readonly label: string;
  readonly weight: number;
  readonly trackingEm: number;
}

const PRESETS: readonly TypePreset[] = [
  { id: "editorial", label: "Editorial", weight: 450, trackingEm: -0.032 },
  { id: "light", label: "Airy", weight: 280, trackingEm: 0.025 },
  { id: "heavy", label: "Sculpted", weight: 780, trackingEm: -0.045 },
];

/**
 * Experiment 02 — Variable Font Interactive Typography (Phase 8.4 Section 18).
 *
 * Uses the loaded variable `DM Sans` font (`wght` + `opsz` axes + controlled tracking)
 * responding to pointer coordinates or keyboard sliders while preserving crisp selectable text.
 */
export function TypographyExperiment() {
  const [weight, setWeight] = useState(450);
  const [trackingEm, setTrackingEm] = useState(-0.032);
  const [pointerTrackEnabled, setPointerTrackEnabled] = useState(true);
  const { isReducedMotion } = useAnimationContext();

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (isReducedMotion || !pointerTrackEnabled || event.pointerType === "touch") return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const rx = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const ry = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));

      setWeight(Math.round(250 + rx * 600));
      setTrackingEm(Number((-0.045 + ry * 0.075).toFixed(3)));
    },
    [isReducedMotion, pointerTrackEnabled]
  );

  const handleReset = useCallback(() => {
    setWeight(450);
    setTrackingEm(-0.032);
  }, []);

  return (
    <div data-experiment-stage="interactive-typography" className="pg-exp-body">
      <div
        onPointerMove={handlePointerMove}
        className="pg-type-stage"
        aria-label="Interactive variable typography specimen"
      >
        <p
          className="pg-type-specimen"
          style={{
            fontWeight: weight,
            fontVariationSettings: `"wght" ${weight}, "opsz" 40`,
            letterSpacing: `${trackingEm}em`,
          }}
        >
          Craft in every detail.
        </p>

        <div className="pg-type-telemetry" aria-hidden="true">
          <span>wght {weight}</span>
          <span>track {trackingEm > 0 ? `+${trackingEm}` : trackingEm}em</span>
        </div>
      </div>

      <div className="pg-controls-row">
        <div className="pg-segmented" role="group" aria-label="Typography presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => {
                setWeight(preset.weight);
                setTrackingEm(preset.trackingEm);
              }}
              className="pg-seg-btn"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <label className="pg-slider-label">
          <span>Weight ({weight})</span>
          <input
            type="range"
            min={250}
            max={850}
            step={10}
            value={weight}
            onChange={(e) => setWeight(Number(e.target.value))}
            className="pg-slider"
          />
        </label>

        <div className="pg-btn-pair">
          <button
            type="button"
            aria-pressed={pointerTrackEnabled && !isReducedMotion}
            disabled={isReducedMotion}
            onClick={() => setPointerTrackEnabled((prev) => !prev)}
            className="pg-action-btn"
          >
            {pointerTrackEnabled && !isReducedMotion ? "Pointer: On" : "Pointer: Off"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset typography settings"
            className="pg-icon-reset"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
