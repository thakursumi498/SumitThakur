import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  BoundedTextureLru,
  IMAGE_DISTORTION_FRAGMENT_SHADER,
  IMAGE_DISTORTION_VERTEX_SHADER,
  IMAGE_TRANSITION_FRAGMENT_SHADER,
  SURFACE_EFFECT_PRESETS,
  clampEffectIntensity,
  computeCoverUvTransform,
  createAsyncRequestGuard,
  createPointerVelocityTracker,
  imageEffectsConfig,
  isImageEffectSurfaceEnabled,
  resolveImageEffectPolicy,
  resolveOptimizedShaderImageUrl,
  transitionPreviewLifecycle,
} from "@/lib/effects";
import type { ThreeDeviceSignals } from "@/types";

const HIGH_DESKTOP_SIGNALS: ThreeDeviceSignals = {
  webglSupported: true,
  webgl2Supported: true,
  reducedMotion: false,
  saveData: false,
  isTouchPrimary: false,
  hardwareConcurrency: 8,
  deviceMemoryGb: 16,
  rendererHint: "Apple M3 Pro",
};

describe("Phase 8.2 — Centralized Image Effects Configuration & Policy", () => {
  it("uses conservative distortion defaults to preserve UI screenshot readability", () => {
    assert.equal(imageEffectsConfig.enabled, true);
    assert.ok(
      imageEffectsConfig.distortionIntensity > 0 && imageEffectsConfig.distortionIntensity <= 0.03
    );
    assert.ok(
      imageEffectsConfig.velocityIntensity > 0 && imageEffectsConfig.velocityIntensity <= 0.025
    );
    assert.ok(imageEffectsConfig.rgbIntensity > 0 && imageEffectsConfig.rgbIntensity <= 0.005);
    assert.ok(imageEffectsConfig.edgeMargin >= 0.002 && imageEffectsConfig.edgeMargin <= 0.01);
    assert.ok(
      imageEffectsConfig.textureCacheLimit >= 6 && imageEffectsConfig.textureCacheLimit <= 16
    );
    assert.ok(SURFACE_EFFECT_PRESETS.workGridCards.distortionIntensity <= 0.02);
    assert.ok(SURFACE_EFFECT_PRESETS.hoverPreview.rgbIntensity <= 0.004);
  });

  it("supports global and per-surface disable switches", () => {
    const disabledAll = { ...imageEffectsConfig, enabled: false };
    assert.equal(isImageEffectSurfaceEnabled("hoverPreview", disabledAll), false);
    assert.equal(isImageEffectSurfaceEnabled("workGridCards", disabledAll), false);
    assert.equal(isImageEffectSurfaceEnabled("caseStudyReveals", disabledAll), false);

    const disabledGrid = {
      ...imageEffectsConfig,
      surfaces: { ...imageEffectsConfig.surfaces, workGridCards: false },
    };
    assert.equal(isImageEffectSurfaceEnabled("workGridCards", disabledGrid), false);
    assert.equal(isImageEffectSurfaceEnabled("hoverPreview", disabledGrid), true);
  });

  it("reuses Phase 8.1 device capability detection cleanly for WebGL fallback decisions", () => {
    const desktopHigh = resolveImageEffectPolicy(HIGH_DESKTOP_SIGNALS, {
      surface: "hoverPreview",
      variant: "liquid-chromatic",
    });
    assert.equal(desktopHigh.useWebGL, true);
    assert.equal(desktopHigh.qualityTier, "high");
    assert.equal(desktopHigh.allowChromatic, true);

    // Reduced motion forces immediate fallback
    const reduced = resolveImageEffectPolicy(
      { ...HIGH_DESKTOP_SIGNALS, reducedMotion: true },
      { surface: "hoverPreview" }
    );
    assert.equal(reduced.useWebGL, false);
    assert.equal(reduced.qualityTier, "fallback");
    assert.equal(reduced.allowChromatic, false);

    // Touch-primary mobile disables hover shaders cleanly
    const touchMobile = resolveImageEffectPolicy(
      { ...HIGH_DESKTOP_SIGNALS, isTouchPrimary: true },
      { surface: "workGridCards" }
    );
    assert.equal(touchMobile.useWebGL, false);
    assert.equal(touchMobile.qualityTier, "fallback");

    // Unsupported WebGL or Save-Data forces fallback
    const noWebGL = resolveImageEffectPolicy(
      { ...HIGH_DESKTOP_SIGNALS, webglSupported: false, webgl2Supported: false },
      { surface: "hoverPreview" }
    );
    assert.equal(noWebGL.useWebGL, false);

    const saveData = resolveImageEffectPolicy(
      { ...HIGH_DESKTOP_SIGNALS, saveData: true },
      { surface: "hoverPreview" }
    );
    assert.equal(saveData.useWebGL, false);

    // Software renderer downgrades to low tier with chromatic aberration disabled
    const software = resolveImageEffectPolicy(
      { ...HIGH_DESKTOP_SIGNALS, rendererHint: "Google SwiftShader" },
      { surface: "hoverPreview", variant: "liquid-chromatic" }
    );
    assert.equal(software.useWebGL, true);
    assert.equal(software.qualityTier, "low");
    assert.equal(software.allowChromatic, false);
    assert.equal(software.dprCap, 1);
  });

  it("clamps invalid or excessive effect intensities safely", () => {
    assert.equal(clampEffectIntensity(Number.NaN, 0.04), 0);
    assert.equal(clampEffectIntensity(-0.2, 0.04), 0);
    assert.equal(clampEffectIntensity(0.9, 0.04), 0.04);
    assert.equal(clampEffectIntensity(0.018, 0.04), 0.018);
  });
});

describe("Phase 8.2 — Preview Lifecycle State Machine", () => {
  it("handles standard enter -> active -> switch -> active -> leave -> idle transitions", () => {
    let state = transitionPreviewLifecycle("idle", "enter");
    assert.equal(state, "entering");
    state = transitionPreviewLifecycle(state, "entered");
    assert.equal(state, "active");
    state = transitionPreviewLifecycle(state, "switch");
    assert.equal(state, "switching");
    state = transitionPreviewLifecycle(state, "switched");
    assert.equal(state, "active");
    state = transitionPreviewLifecycle(state, "leave");
    assert.equal(state, "leaving");
    state = transitionPreviewLifecycle(state, "left");
    assert.equal(state, "idle");
  });

  it("recovers cleanly from rapid re-entry and route/filter resets", () => {
    assert.equal(transitionPreviewLifecycle("leaving", "enter"), "entering");
    assert.equal(transitionPreviewLifecycle("entering", "switch"), "switching");
    assert.equal(transitionPreviewLifecycle("switching", "reset"), "idle");
    assert.equal(transitionPreviewLifecycle("idle", "leave"), "idle");
  });
});

describe("Phase 8.2 — Damped Pointer Velocity Tracker", () => {
  it("tracks damped pointer movement, clamps velocity, and settles to 0 on leave", () => {
    const tracker = createPointerVelocityTracker({ maxVelocity: 1.0, settleEpsilon: 0.002 });
    assert.equal(tracker.getSnapshot().isSettled, true);

    tracker.setHovered(true);
    tracker.setPointer(0.2, 0.3);
    tracker.setPointer(0.95, 0.85);
    const activeSnap = tracker.step(1 / 60);

    assert.equal(activeSnap.isSettled, false);
    assert.ok(activeSnap.hover > 0);
    assert.ok(Math.abs(activeSnap.vx) <= 1.0);
    assert.ok(Math.abs(activeSnap.vy) <= 1.0);
    assert.ok(activeSnap.speed > 0);

    // Leaving and advancing simulation returns smoothly to resting state
    tracker.setHovered(false);
    let finalSnap = activeSnap;
    for (let i = 0; i < 120; i += 1) {
      finalSnap = tracker.step(1 / 60);
    }

    assert.equal(finalSnap.hover, 0);
    assert.equal(finalSnap.speed, 0);
    assert.equal(finalSnap.isSettled, true);
  });

  it("ignores non-finite pointer and impulse inputs safely", () => {
    const tracker = createPointerVelocityTracker();
    tracker.setPointer(Number.NaN, Number.POSITIVE_INFINITY);
    tracker.addImpulse(Number.NaN, Number.NEGATIVE_INFINITY);
    const snap = tracker.step(Number.NaN);
    assert.ok(Number.isFinite(snap.x));
    assert.ok(Number.isFinite(snap.y));
    assert.ok(Number.isFinite(snap.vx));
    assert.ok(Number.isFinite(snap.vy));
  });
});

describe("Phase 8.2 — Cover UV Aspect Ratio & Texture Cache Management", () => {
  it("computes exact object-fit cover UV ratios without stretching", () => {
    // Same aspect ratio (4:3 in 4:3)
    const exact = computeCoverUvTransform(400, 300, 1200, 900);
    assert.equal(exact.scaleX, 1);
    assert.equal(exact.scaleY, 1);
    assert.equal(exact.offsetX, 0);
    assert.equal(exact.offsetY, 0);

    // Wide 16:9 image inside 4:3 container -> crops horizontally (scaleX < 1, scaleY = 1)
    const wide = computeCoverUvTransform(400, 300, 1600, 900);
    assert.ok(wide.scaleX < 1 && Math.abs(wide.scaleX - 0.75) < 0.001);
    assert.equal(wide.scaleY, 1);
    assert.ok(Math.abs(wide.offsetX - 0.125) < 0.001);

    // Tall 3:4 image inside 16:10 container -> crops vertically (scaleX = 1, scaleY < 1)
    const tall = computeCoverUvTransform(1600, 1000, 900, 1200);
    assert.equal(tall.scaleX, 1);
    assert.ok(tall.scaleY < 1);
    assert.ok(tall.offsetY > 0);

    // Safe handling of zero dimensions
    const safe = computeCoverUvTransform(0, 0, 0, 0);
    assert.equal(safe.scaleX, 1);
    assert.equal(safe.scaleY, 1);
  });

  it("enforces bounded LRU eviction while protecting pinned active textures", () => {
    const disposed: string[] = [];
    const makeTex = (id: string) => ({
      id,
      dispose: () => {
        disposed.push(id);
      },
    });

    const lru = new BoundedTextureLru<{ id: string; dispose: () => void }>(3);
    lru.set("a", makeTex("a"), true); // pinned active texture
    lru.set("b", makeTex("b"));
    lru.set("c", makeTex("c"));
    assert.equal(lru.size, 3);

    // Adding "d" must evict oldest UNPINNED ("b"), NEVER pinned ("a")
    lru.set("d", makeTex("d"));
    assert.equal(lru.has("a"), true);
    assert.equal(lru.has("b"), false);
    assert.deepEqual(disposed, ["b"]);

    // Touching "c" promotes it, so adding "e" evicts "d"
    assert.ok(lru.get("c"));
    lru.set("e", makeTex("e"));
    assert.equal(lru.has("a"), true);
    assert.equal(lru.has("c"), true);
    assert.equal(lru.has("d"), false);
    assert.deepEqual(disposed, ["b", "d"]);

    // Releasing "a" and disposing all cleans up every remaining GPU resource
    lru.release("a");
    assert.equal(lru.getRefCount("a"), 0);
    lru.disposeAll();
    assert.equal(lru.size, 0);
    assert.equal(disposed.length, 5);
  });

  it("guards rapid async texture requests and resolves preview-sized optimized URLs", () => {
    const guard = createAsyncRequestGuard();
    const first = guard.next();
    const second = guard.next();
    assert.equal(guard.isCurrent(first), false);
    assert.equal(guard.isCurrent(second), true);
    guard.invalidate();
    assert.equal(guard.isCurrent(second), false);

    assert.equal(
      resolveOptimizedShaderImageUrl("/images/demo/projects/staffsphere/thumb.jpg", 640),
      "/_next/image?url=%2Fimages%2Fdemo%2Fprojects%2Fstaffsphere%2Fthumb.jpg&w=640&q=85"
    );
    assert.equal(
      resolveOptimizedShaderImageUrl("data:image/png;base64,abc", 640),
      "data:image/png;base64,abc"
    );
  });
});

describe("Phase 8.2 — GLSL Shader Source Synchronization & Safety", () => {
  it("keeps src/shaders/* files verbatim identical to shader-material.ts exports", () => {
    const shadersDir = path.join(process.cwd(), "src", "shaders");
    const vertDisk = fs.readFileSync(path.join(shadersDir, "image-distortion.vert"), "utf8");
    const distDisk = fs.readFileSync(path.join(shadersDir, "image-distortion.frag"), "utf8");
    const transDisk = fs.readFileSync(path.join(shadersDir, "image-transition.frag"), "utf8");

    assert.equal(vertDisk, IMAGE_DISTORTION_VERTEX_SHADER);
    assert.equal(distDisk, IMAGE_DISTORTION_FRAGMENT_SHADER);
    assert.equal(transDisk, IMAGE_TRANSITION_FRAGMENT_SHADER);

    // Verify safe UV clamping and Three.js sRGB output encoding chunk are present in both fragment shaders
    assert.match(distDisk, /clamp\(/);
    assert.match(distDisk, /#include <colorspace_fragment>/);
    assert.match(distDisk, /computeCoverUv/);

    assert.match(transDisk, /clamp\(/);
    assert.match(transDisk, /#include <colorspace_fragment>/);
    assert.match(transDisk, /computeCoverUv/);
  });
});
