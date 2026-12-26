import * as THREE from "three";
import type { CoverUvTransform } from "@/types";
import { clampEffectIntensity, imageEffectsConfig } from "./effect-config";

/**
 * Verbatim GLSL shader sources synchronized with `src/shaders/image-distortion.vert`,
 * `src/shaders/image-distortion.frag`, and `src/shaders/image-transition.frag`.
 * (Synchronization is enforced automatically by `tests/effects.test.ts`.)
 */
export const IMAGE_DISTORTION_VERTEX_SHADER = `varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const IMAGE_DISTORTION_FRAGMENT_SHADER = `precision highp float;

uniform sampler2D uTexture;
uniform vec2 uResolution;
uniform vec2 uImageResolution;
uniform vec2 uPointer;
uniform vec2 uVelocity;
uniform float uHover;
uniform float uTime;
uniform float uDistortionIntensity;
uniform float uVelocityIntensity;
uniform float uRgbIntensity;
uniform float uEdgeMargin;

varying vec2 vUv;

vec2 computeCoverUv(vec2 uv, vec2 planeRes, vec2 imageRes) {
  float safePlaneW = max(planeRes.x, 1.0);
  float safePlaneH = max(planeRes.y, 1.0);
  float safeImgW = max(imageRes.x, 1.0);
  float safeImgH = max(imageRes.y, 1.0);

  float planeAspect = safePlaneW / safePlaneH;
  float imageAspect = safeImgW / safeImgH;

  vec2 ratio = vec2(
    min(planeAspect / imageAspect, 1.0),
    min(imageAspect / planeAspect, 1.0)
  );

  return vec2(
    uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    uv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
}

void main() {
  vec2 baseUv = computeCoverUv(vUv, uResolution, uImageResolution);

  // Preserve image aspect when measuring radial distance from pointer
  float aspect = max(uResolution.x, 1.0) / max(uResolution.y, 1.0);
  vec2 delta = vUv - uPointer;
  vec2 scaledDelta = vec2(delta.x * aspect, delta.y);
  float dist = length(scaledDelta);

  // Soft Gaussian-like radial influence around the cursor
  float influence = exp(-dist * dist * 5.2) * uHover;

  // Taper displacement smoothly near frame boundaries to prevent edge stretching
  float edgeX = smoothstep(0.0, 0.14, vUv.x) * smoothstep(0.0, 0.14, 1.0 - vUv.x);
  float edgeY = smoothstep(0.0, 0.14, vUv.y) * smoothstep(0.0, 0.14, 1.0 - vUv.y);
  float edgeMask = edgeX * edgeY;

  // Subtle organic liquid wave + controlled pointer velocity pull
  float waveA = sin(dist * 11.0 - uTime * 2.1);
  float waveB = cos(scaledDelta.x * 7.5 + scaledDelta.y * 6.5 + uTime * 1.4);
  vec2 rippleDir = dist > 0.0001 ? normalize(scaledDelta) : vec2(0.0);

  vec2 fluidOffset =
    (rippleDir * waveA * 0.6 + vec2(waveB, -waveB) * 0.25) * uDistortionIntensity * influence;
  vec2 velocityOffset = -uVelocity * uVelocityIntensity * (0.35 + influence * 0.65);

  vec2 totalOffset = (fluidOffset + velocityOffset) * edgeMask;
  totalOffset = clamp(totalOffset, vec2(-0.045), vec2(0.045));

  float margin = clamp(uEdgeMargin, 0.001, 0.02);
  vec2 sampleUv = clamp(baseUv + totalOffset, vec2(margin), vec2(1.0 - margin));

  // Transient velocity-modulated RGB chromatic accent (zero at rest)
  float speed = length(uVelocity);
  float chromaAmount = uRgbIntensity * min(1.0, speed * 2.4) * uHover * edgeMask;
  vec2 chromaShift = speed > 0.0005 ? normalize(uVelocity) * chromaAmount : vec2(chromaAmount, 0.0);

  vec2 uvR = clamp(sampleUv + chromaShift, vec2(margin), vec2(1.0 - margin));
  vec2 uvB = clamp(sampleUv - chromaShift, vec2(margin), vec2(1.0 - margin));

  float r = texture2D(uTexture, uvR).r;
  vec4 baseSample = texture2D(uTexture, sampleUv);
  float b = texture2D(uTexture, uvB).b;

  gl_FragColor = vec4(r, baseSample.g, b, baseSample.a);
  #include <colorspace_fragment>
}
`;

export const IMAGE_TRANSITION_FRAGMENT_SHADER = `precision highp float;

uniform sampler2D uTextureCurrent;
uniform sampler2D uTextureNext;
uniform vec2 uResolution;
uniform vec2 uCurrentImageResolution;
uniform vec2 uNextImageResolution;
uniform vec2 uPointer;
uniform vec2 uVelocity;
uniform float uProgress;
uniform float uDirection;
uniform float uHover;
uniform float uTime;
uniform float uDistortionIntensity;
uniform float uVelocityIntensity;
uniform float uRgbIntensity;
uniform float uEdgeMargin;

varying vec2 vUv;

vec2 computeCoverUv(vec2 uv, vec2 planeRes, vec2 imageRes) {
  float safePlaneW = max(planeRes.x, 1.0);
  float safePlaneH = max(planeRes.y, 1.0);
  float safeImgW = max(imageRes.x, 1.0);
  float safeImgH = max(imageRes.y, 1.0);

  float planeAspect = safePlaneW / safePlaneH;
  float imageAspect = safeImgW / safeImgH;

  vec2 ratio = vec2(
    min(planeAspect / imageAspect, 1.0),
    min(imageAspect / planeAspect, 1.0)
  );

  return vec2(
    uv.x * ratio.x + (1.0 - ratio.x) * 0.5,
    uv.y * ratio.y + (1.0 - ratio.y) * 0.5
  );
}

void main() {
  float progress = clamp(uProgress, 0.0, 1.0);
  float bell = sin(progress * 3.14159265);
  float margin = clamp(uEdgeMargin, 0.001, 0.02);

  // Soft directional sweep mask combined with organic sine ripple
  float sweepWave = sin(vUv.x * 5.0 + uTime * 1.6) * 0.035 * bell;
  float directionalAxis = uDirection >= 0.0 ? (1.0 - vUv.y) : vUv.y;
  float mixMask = smoothstep(
    progress * 1.24 - 0.24,
    progress * 1.24,
    directionalAxis + sweepWave
  );
  float blend = 1.0 - mixMask;

  // Taper edge distortion to avoid artifacts along frame boundaries
  float edgeX = smoothstep(0.0, 0.12, vUv.x) * smoothstep(0.0, 0.12, 1.0 - vUv.x);
  float edgeY = smoothstep(0.0, 0.12, vUv.y) * smoothstep(0.0, 0.12, 1.0 - vUv.y);
  float edgeMask = edgeX * edgeY;

  // Pointer velocity liquid response (restrained for crisp UI previews)
  vec2 delta = vUv - uPointer;
  float radial = exp(-dot(delta, delta) * 4.2) * uHover;
  vec2 pointerOffset = -uVelocity * uVelocityIntensity * (0.4 + radial * 0.6) * edgeMask;

  // Directional soft displacement during image-to-image switching
  float dirSign = uDirection >= 0.0 ? 1.0 : -1.0;
  float wave = sin(vUv.x * 7.5 + vUv.y * 4.5 + uTime * 1.8) * 0.35;
  vec2 currentDisp = vec2(wave * 0.45, dirSign * 0.85) * uDistortionIntensity * bell * (1.0 - progress) * edgeMask;
  vec2 nextDisp = vec2(-wave * 0.45, -dirSign * 0.85) * uDistortionIntensity * bell * progress * edgeMask;

  vec2 uvCurrentBase = computeCoverUv(vUv, uResolution, uCurrentImageResolution);
  vec2 uvNextBase = computeCoverUv(vUv, uResolution, uNextImageResolution);

  vec2 uvCurrent = clamp(uvCurrentBase + currentDisp + pointerOffset, vec2(margin), vec2(1.0 - margin));
  vec2 uvNext = clamp(uvNextBase + nextDisp + pointerOffset, vec2(margin), vec2(1.0 - margin));

  // Transient RGB separation during transition peak or fast pointer sweeps only
  float velocityFactor = min(1.0, length(uVelocity) * 2.1);
  float chroma = uRgbIntensity * max(bell * 0.85, velocityFactor * 0.65 * uHover) * edgeMask;
  vec2 chromaOffset = vec2(chroma, chroma * 0.35 * dirSign);

  vec3 colCurrent = vec3(
    texture2D(uTextureCurrent, clamp(uvCurrent + chromaOffset, vec2(margin), vec2(1.0 - margin))).r,
    texture2D(uTextureCurrent, uvCurrent).g,
    texture2D(uTextureCurrent, clamp(uvCurrent - chromaOffset, vec2(margin), vec2(1.0 - margin))).b
  );

  vec3 colNext = vec3(
    texture2D(uTextureNext, clamp(uvNext + chromaOffset, vec2(margin), vec2(1.0 - margin))).r,
    texture2D(uTextureNext, uvNext).g,
    texture2D(uTextureNext, clamp(uvNext - chromaOffset, vec2(margin), vec2(1.0 - margin))).b
  );

  vec3 finalRgb = mix(colCurrent, colNext, blend);
  gl_FragColor = vec4(finalRgb, 1.0);
  #include <colorspace_fragment>
}
`;

/**
 * Pure aspect-ratio cover UV transform matching GLSL `computeCoverUv` and CSS `object-fit: cover`
 * (Phase 8.2 Section 23).
 */
export function computeCoverUvTransform(
  containerWidth: number,
  containerHeight: number,
  imageWidth: number,
  imageHeight: number
): CoverUvTransform {
  const safePlaneW = Math.max(Number.isFinite(containerWidth) ? containerWidth : 1, 1);
  const safePlaneH = Math.max(Number.isFinite(containerHeight) ? containerHeight : 1, 1);
  const safeImgW = Math.max(Number.isFinite(imageWidth) ? imageWidth : 1, 1);
  const safeImgH = Math.max(Number.isFinite(imageHeight) ? imageHeight : 1, 1);

  const planeAspect = safePlaneW / safePlaneH;
  const imageAspect = safeImgW / safeImgH;

  const scaleX = Math.min(planeAspect / imageAspect, 1);
  const scaleY = Math.min(imageAspect / planeAspect, 1);

  return {
    scaleX,
    scaleY,
    offsetX: (1 - scaleX) * 0.5,
    offsetY: (1 - scaleY) * 0.5,
  };
}

export interface ImageDistortionMaterialOptions {
  readonly texture: THREE.Texture;
  readonly resolutionWidth: number;
  readonly resolutionHeight: number;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly distortionIntensity?: number;
  readonly velocityIntensity?: number;
  readonly rgbIntensity?: number;
  readonly edgeMargin?: number;
}

export interface ImageDistortionUniforms {
  readonly uTexture: { value: THREE.Texture };
  readonly uResolution: { value: THREE.Vector2 };
  readonly uImageResolution: { value: THREE.Vector2 };
  readonly uPointer: { value: THREE.Vector2 };
  readonly uVelocity: { value: THREE.Vector2 };
  readonly uHover: { value: number };
  readonly uTime: { value: number };
  readonly uDistortionIntensity: { value: number };
  readonly uVelocityIntensity: { value: number };
  readonly uRgbIntensity: { value: number };
  readonly uEdgeMargin: { value: number };
}

export interface ImageTransitionUniforms {
  readonly uTextureCurrent: { value: THREE.Texture };
  readonly uTextureNext: { value: THREE.Texture };
  readonly uResolution: { value: THREE.Vector2 };
  readonly uCurrentImageResolution: { value: THREE.Vector2 };
  readonly uNextImageResolution: { value: THREE.Vector2 };
  readonly uPointer: { value: THREE.Vector2 };
  readonly uVelocity: { value: THREE.Vector2 };
  readonly uProgress: { value: number };
  readonly uDirection: { value: number };
  readonly uHover: { value: number };
  readonly uTime: { value: number };
  readonly uDistortionIntensity: { value: number };
  readonly uVelocityIntensity: { value: number };
  readonly uRgbIntensity: { value: number };
  readonly uEdgeMargin: { value: number };
}

export interface ImageDistortionMaterialBundle {
  readonly material: THREE.ShaderMaterial;
  readonly uniforms: ImageDistortionUniforms;
}

export interface ImageTransitionMaterialBundle {
  readonly material: THREE.ShaderMaterial;
  readonly uniforms: ImageTransitionUniforms;
}

export function createImageDistortionMaterial(
  options: ImageDistortionMaterialOptions
): ImageDistortionMaterialBundle {
  const uniforms: ImageDistortionUniforms = {
    uTexture: { value: options.texture },
    uResolution: {
      value: new THREE.Vector2(
        Math.max(1, options.resolutionWidth),
        Math.max(1, options.resolutionHeight)
      ),
    },
    uImageResolution: {
      value: new THREE.Vector2(Math.max(1, options.imageWidth), Math.max(1, options.imageHeight)),
    },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uVelocity: { value: new THREE.Vector2(0, 0) },
    uHover: { value: 0 },
    uTime: { value: 0 },
    uDistortionIntensity: {
      value: clampEffectIntensity(
        options.distortionIntensity ?? imageEffectsConfig.distortionIntensity,
        0.04
      ),
    },
    uVelocityIntensity: {
      value: clampEffectIntensity(
        options.velocityIntensity ?? imageEffectsConfig.velocityIntensity,
        0.03
      ),
    },
    uRgbIntensity: {
      value: clampEffectIntensity(options.rgbIntensity ?? imageEffectsConfig.rgbIntensity, 0.008),
    },
    uEdgeMargin: {
      value: clampEffectIntensity(options.edgeMargin ?? imageEffectsConfig.edgeMargin, 0.02),
    },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: IMAGE_DISTORTION_VERTEX_SHADER,
    fragmentShader: IMAGE_DISTORTION_FRAGMENT_SHADER,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });

  return { material, uniforms };
}

export interface ImageTransitionMaterialOptions {
  readonly currentTexture: THREE.Texture;
  readonly nextTexture: THREE.Texture;
  readonly resolutionWidth: number;
  readonly resolutionHeight: number;
  readonly currentImageWidth: number;
  readonly currentImageHeight: number;
  readonly nextImageWidth: number;
  readonly nextImageHeight: number;
  readonly distortionIntensity?: number;
  readonly velocityIntensity?: number;
  readonly rgbIntensity?: number;
  readonly edgeMargin?: number;
}

export function createImageTransitionMaterial(
  options: ImageTransitionMaterialOptions
): ImageTransitionMaterialBundle {
  const uniforms: ImageTransitionUniforms = {
    uTextureCurrent: { value: options.currentTexture },
    uTextureNext: { value: options.nextTexture },
    uResolution: {
      value: new THREE.Vector2(
        Math.max(1, options.resolutionWidth),
        Math.max(1, options.resolutionHeight)
      ),
    },
    uCurrentImageResolution: {
      value: new THREE.Vector2(
        Math.max(1, options.currentImageWidth),
        Math.max(1, options.currentImageHeight)
      ),
    },
    uNextImageResolution: {
      value: new THREE.Vector2(
        Math.max(1, options.nextImageWidth),
        Math.max(1, options.nextImageHeight)
      ),
    },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uVelocity: { value: new THREE.Vector2(0, 0) },
    uProgress: { value: 0 },
    uDirection: { value: 1 },
    uHover: { value: 0 },
    uTime: { value: 0 },
    uDistortionIntensity: {
      value: clampEffectIntensity(
        options.distortionIntensity ?? imageEffectsConfig.distortionIntensity,
        0.04
      ),
    },
    uVelocityIntensity: {
      value: clampEffectIntensity(
        options.velocityIntensity ?? imageEffectsConfig.velocityIntensity,
        0.03
      ),
    },
    uRgbIntensity: {
      value: clampEffectIntensity(options.rgbIntensity ?? imageEffectsConfig.rgbIntensity, 0.008),
    },
    uEdgeMargin: {
      value: clampEffectIntensity(options.edgeMargin ?? imageEffectsConfig.edgeMargin, 0.02),
    },
  };

  const material = new THREE.ShaderMaterial({
    vertexShader: IMAGE_DISTORTION_VERTEX_SHADER,
    fragmentShader: IMAGE_TRANSITION_FRAGMENT_SHADER,
    uniforms: uniforms as unknown as Record<string, THREE.IUniform>,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });

  return { material, uniforms };
}

/**
 * Creates a lightweight 1×1 neutral charcoal DataTexture used only as a safe placeholder
 * before the first real project texture binds to a ShaderMaterial (never exposed visually).
 */
export function createNeutralFallbackTexture(): THREE.DataTexture {
  const data = new Uint8Array([28, 29, 32, 255]);
  const tex = new THREE.DataTexture(data, 1, 1, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
