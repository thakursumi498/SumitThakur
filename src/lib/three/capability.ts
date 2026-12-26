import type {
  ThreeDeviceSignals,
  ThreeMobilePolicy,
  ThreeQualitySpec,
  ThreeQualityTier,
} from "@/types/three";
import { threeSceneConfig } from "./scene-config";

const SOFTWARE_RENDERER_PATTERN = /swiftshader|llvmpipe|software|mesa offscreen|basic render/i;

/**
 * Pure deterministic capability classifier (Phase 8.1 Sections 17, 18, 24).
 *
 * Uses actual hardware, WebGL, reduced-motion, data-saver, and pointer signals rather
 * than screen width alone. Guarantees graceful fallback whenever WebGL is unavailable,
 * reduced motion is requested, or the device signals constrained capabilities.
 */
export function selectInitialQualityTier(
  signals: ThreeDeviceSignals,
  options?: {
    readonly enabled?: boolean;
    readonly mobilePolicy?: ThreeMobilePolicy;
  }
): ThreeQualityTier {
  const enabled = options?.enabled ?? threeSceneConfig.enabled;
  const mobilePolicy = options?.mobilePolicy ?? threeSceneConfig.mobilePolicy;

  if (!enabled) return "fallback";
  if (!signals.webglSupported) return "fallback";
  if (signals.reducedMotion) return "fallback";
  if (signals.saveData) return "fallback";

  if (signals.rendererHint && SOFTWARE_RENDERER_PATTERN.test(signals.rendererHint)) {
    return "low";
  }

  if (signals.isTouchPrimary && mobilePolicy === "static-fallback") {
    return "fallback";
  }

  const cores = signals.hardwareConcurrency;
  const memory = signals.deviceMemoryGb;

  const isVeryLowHardware =
    (typeof cores === "number" && cores <= 2) || (typeof memory === "number" && memory <= 2);
  if (isVeryLowHardware) {
    return signals.isTouchPrimary ? "fallback" : "low";
  }

  if (signals.isTouchPrimary) {
    return "low";
  }

  const isMidHardware =
    !signals.webgl2Supported ||
    (typeof cores === "number" && cores <= 4) ||
    (typeof memory === "number" && memory <= 4);

  if (isMidHardware) {
    return "medium";
  }

  return "high";
}

/**
 * Controlled one-way quality step-down helper preventing oscillation between tiers.
 */
export function downgradeQualityTier(current: ThreeQualityTier): ThreeQualityTier {
  switch (current) {
    case "high":
      return "medium";
    case "medium":
      return "low";
    case "low":
      return "fallback";
    case "fallback":
      return "fallback";
  }
}

export function getQualitySpec(tier: Exclude<ThreeQualityTier, "fallback">): ThreeQualitySpec {
  return threeSceneConfig.quality[tier];
}

/**
 * Client-side browser capability probe (never invoked during SSR).
 * Creates and immediately releases a tiny probe context to detect WebGL2/WebGL1 support
 * without leaving an active WebGL context dangling.
 */
export function probeBrowserThreeCapabilities(reducedMotion: boolean): ThreeDeviceSignals {
  if (typeof window === "undefined" || typeof document === "undefined") {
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

  let webglSupported = false;
  let webgl2Supported = false;
  let rendererHint: string | null = null;

  try {
    const canvas = document.createElement("canvas");
    const gl2 = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false });
    const gl =
      gl2 ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("experimental-webgl");

    if (gl) {
      webglSupported = true;
      webgl2Supported = Boolean(gl2);

      const glCtx = gl as WebGLRenderingContext;
      const debugInfo = glCtx.getExtension("WEBGL_debug_renderer_info");
      if (debugInfo) {
        const unmasked = glCtx.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL);
        if (typeof unmasked === "string") {
          rendererHint = unmasked;
        }
      }

      const loseCtx = glCtx.getExtension("WEBGL_lose_context");
      loseCtx?.loseContext();
    }
  } catch {
    webglSupported = false;
    webgl2Supported = false;
  }

  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };

  const isTouchPrimary =
    typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

  return {
    webglSupported,
    webgl2Supported,
    reducedMotion,
    saveData: Boolean(nav.connection?.saveData),
    isTouchPrimary,
    hardwareConcurrency:
      typeof nav.hardwareConcurrency === "number" ? nav.hardwareConcurrency : null,
    deviceMemoryGb: typeof nav.deviceMemory === "number" ? nav.deviceMemory : null,
    rendererHint,
  };
}
