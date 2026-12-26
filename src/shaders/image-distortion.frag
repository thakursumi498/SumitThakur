precision highp float;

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
