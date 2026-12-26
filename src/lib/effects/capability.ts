import { probeBrowserThreeCapabilities } from "@/lib/three/capability";
import type { ThreeDeviceSignals } from "@/types";

let cachedBaseSignals: Omit<ThreeDeviceSignals, "reducedMotion"> | null = null;

/**
 * Reuses Phase 8.1's `probeBrowserThreeCapabilities` with module-level caching so
 * interactive image cards and hover previews probe WebGL capability at most once per
 * session without creating throwaway probe contexts on repeated hovers.
 */
export function getCachedImageEffectSignals(reducedMotion: boolean): ThreeDeviceSignals {
  if (typeof window === "undefined") {
    return {
      webglSupported: false,
      webgl2Supported: false,
      reducedMotion,
      saveData: false,
      isTouchPrimary: false,
      hardwareConcurrency: null,
      deviceMemoryGb: null,
      rendererHint: null,
    };
  }

  if (!cachedBaseSignals) {
    const probed = probeBrowserThreeCapabilities(reducedMotion);
    cachedBaseSignals = {
      webglSupported: probed.webglSupported,
      webgl2Supported: probed.webgl2Supported,
      saveData: probed.saveData,
      isTouchPrimary: probed.isTouchPrimary,
      hardwareConcurrency: probed.hardwareConcurrency,
      deviceMemoryGb: probed.deviceMemoryGb,
      rendererHint: probed.rendererHint,
    };
  }

  return {
    ...cachedBaseSignals,
    reducedMotion,
  };
}
