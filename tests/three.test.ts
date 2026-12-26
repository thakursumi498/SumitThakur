import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSafeLocalThreeAssetPath } from "@/lib/three/asset-loader";
import {
  downgradeQualityTier,
  getQualitySpec,
  selectInitialQualityTier,
} from "@/lib/three/capability";
import { threeSceneConfig } from "@/lib/three/scene-config";
import type { ThreeDeviceSignals } from "@/types/three";

const baseDesktopHigh: ThreeDeviceSignals = {
  webglSupported: true,
  webgl2Supported: true,
  reducedMotion: false,
  saveData: false,
  isTouchPrimary: false,
  hardwareConcurrency: 8,
  deviceMemoryGb: 16,
  rendererHint: "ANGLE (Apple, Apple M3 Pro, OpenGL 4.1)",
};

describe("Phase 8.1 WebGL Capability Classification & Quality Tiers (Sections 17, 18, 24)", () => {
  it("selects high, medium, low, and fallback tiers strictly from capability signals", () => {
    assert.equal(selectInitialQualityTier(baseDesktopHigh), "high");
    assert.equal(
      selectInitialQualityTier({ ...baseDesktopHigh, hardwareConcurrency: 4, deviceMemoryGb: 4 }),
      "medium"
    );
    assert.equal(
      selectInitialQualityTier({ ...baseDesktopHigh, webgl2Supported: false }),
      "medium"
    );
    assert.equal(
      selectInitialQualityTier({ ...baseDesktopHigh, hardwareConcurrency: 2, deviceMemoryGb: 2 }),
      "low"
    );
    assert.equal(
      selectInitialQualityTier({ ...baseDesktopHigh, rendererHint: "Google SwiftShader" }),
      "low"
    );
  });

  it("forces static fallback on disabled WebGL, reduced motion, Save-Data, or unsupported GPU", () => {
    assert.equal(selectInitialQualityTier(baseDesktopHigh, { enabled: false }), "fallback");
    assert.equal(
      selectInitialQualityTier({ ...baseDesktopHigh, webglSupported: false }),
      "fallback"
    );
    assert.equal(selectInitialQualityTier({ ...baseDesktopHigh, reducedMotion: true }), "fallback");
    assert.equal(selectInitialQualityTier({ ...baseDesktopHigh, saveData: true }), "fallback");
  });

  it("respects mobile rendering policy (simplified vs static-fallback) and constrained touch devices", () => {
    const touchMid: ThreeDeviceSignals = {
      ...baseDesktopHigh,
      isTouchPrimary: true,
      hardwareConcurrency: 6,
      deviceMemoryGb: 6,
    };
    assert.equal(selectInitialQualityTier(touchMid, { mobilePolicy: "simplified" }), "low");
    assert.equal(
      selectInitialQualityTier(touchMid, { mobilePolicy: "static-fallback" }),
      "fallback"
    );
    assert.equal(
      selectInitialQualityTier(
        { ...touchMid, hardwareConcurrency: 2, deviceMemoryGb: 2 },
        { mobilePolicy: "simplified" }
      ),
      "fallback"
    );
  });

  it("steps down quality monotonically without oscillating and caps DPR strictly", () => {
    assert.equal(downgradeQualityTier("high"), "medium");
    assert.equal(downgradeQualityTier("medium"), "low");
    assert.equal(downgradeQualityTier("low"), "fallback");
    assert.equal(downgradeQualityTier("fallback"), "fallback");

    const high = getQualitySpec("high");
    const medium = getQualitySpec("medium");
    const low = getQualitySpec("low");

    assert.ok(high.dpr[1] <= 2 && high.dpr[1] > medium.dpr[1]);
    assert.ok(medium.dpr[1] > low.dpr[1]);
    assert.ok(low.dpr[1] <= 1.25);
    assert.ok(high.tubeTubularSegments > medium.tubeTubularSegments);
    assert.ok(medium.tubeTubularSegments > low.tubeTubularSegments);
  });
});

describe("Phase 8.1 Centralized Scene Config & Local Asset Path Safety (Sections 21 & 29)", () => {
  it("enforces local-only traversal-free asset paths and rejects remote CDN URLs", () => {
    assert.equal(isSafeLocalThreeAssetPath("/models/st-monogram.glb"), true);
    assert.equal(isSafeLocalThreeAssetPath("/textures/brushed-metal.webp"), true);
    assert.equal(isSafeLocalThreeAssetPath("/models/../secrets.glb"), false);
    assert.equal(isSafeLocalThreeAssetPath("https://cdn.example.com/model.glb"), false);
    assert.equal(isSafeLocalThreeAssetPath("//cdn.example.com/env.hdr"), false);
    assert.equal(isSafeLocalThreeAssetPath("/models/script.js"), false);
    assert.equal(isSafeLocalThreeAssetPath(null), false);
  });

  it("maintains bounded camera, accent palette, and interaction clamping defaults", () => {
    assert.equal(threeSceneConfig.accentColor, "#455CE9");
    assert.equal(threeSceneConfig.backgroundColor, "#1C1D20");
    assert.equal(threeSceneConfig.sculptureVariant, "st-monogram");
    assert.ok(threeSceneConfig.camera.fov >= 28 && threeSceneConfig.camera.fov <= 45);
    assert.ok(threeSceneConfig.interaction.pointerMaxRotY <= 0.45);
    assert.ok(threeSceneConfig.interaction.pointerMaxRotX <= 0.3);
    assert.equal(threeSceneConfig.performance.maxAutoDowngrades, 1);
  });
});
