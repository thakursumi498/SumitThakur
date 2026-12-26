export { getCachedImageEffectSignals } from "./capability";
export {
  SURFACE_EFFECT_PRESETS,
  clampEffectIntensity,
  imageEffectsConfig,
  isImageEffectSurfaceEnabled,
  resolveImageEffectPolicy,
  transitionPreviewLifecycle,
} from "./effect-config";
export {
  createPointerVelocityTracker,
  type PointerVelocityTracker,
  type PointerVelocityTrackerOptions,
} from "./pointer-state";
export {
  BoundedTextureLru,
  ShaderTextureCache,
  createAsyncRequestGuard,
  resolveOptimizedShaderImageUrl,
  type LoadedShaderTexture,
} from "./texture-cache";
export {
  IMAGE_DISTORTION_FRAGMENT_SHADER,
  IMAGE_DISTORTION_VERTEX_SHADER,
  IMAGE_TRANSITION_FRAGMENT_SHADER,
  computeCoverUvTransform,
  createImageDistortionMaterial,
  createImageTransitionMaterial,
  createNeutralFallbackTexture,
  type ImageDistortionMaterialBundle,
  type ImageDistortionMaterialOptions,
  type ImageDistortionUniforms,
  type ImageTransitionMaterialBundle,
  type ImageTransitionMaterialOptions,
  type ImageTransitionUniforms,
} from "./shader-material";
