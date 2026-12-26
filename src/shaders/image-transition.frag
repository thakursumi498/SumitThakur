precision highp float;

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
