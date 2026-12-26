# Project Image Effects & WebGL Shader Architecture (`IMAGE-EFFECTS.md`)

Phase 8.2 upgrades project image interactions across Sumit Thakur's personal portfolio with original GLSL liquid distortion, pointer-velocity shader project previews, editorial masked image reveals, and coordinated project transitions — while preserving UI screenshot readability, accessibility, mobile performance, and zero idle GPU overhead.

---

## 1. Implemented Effect Types

1. **Single-Context GLSL Floating Project Preview (`ProjectHoverPreviewShader`)**
   - Smooth directional wave + fluid displacement image-to-image transitions (`uTextureCurrent → uTextureNext`) with damped pointer-velocity response and subtle, strictly transient mid-transition RGB chromatic accent.
   - Powers both **Homepage Selected Work** (`/`) and **Work Archive List View** (`/work`) through the existing single portal `ProjectPreviewProvider`.
2. **On-Demand Liquid Image Distortion (`DistortionImage` + `LiquidImageCanvas`)**
   - Soft, organic pointer-centered fluid displacement around the cursor with smooth boundary tapering and clamped UV coordinates (`[0.004, 0.996]`).
   - Used selectively on **Work Archive Grid Cards** (`/work` Grid View) and **Case Study Next Project Banners** (`/work/[slug]`).
   - Mounts a lightweight WebGL canvas **only while hovered on fine-pointer desktop displays** and disposes it automatically after the pointer leaves and settles back to rest (`0` WebGL contexts at rest across all cards).
3. **Editorial Masked Case Study Image Reveals (`ImageReveal` + `MediaReveal` + `createMediaReveal`)**
   - Three restrained, consistent reveal modes:
     - `scale`: LCP-safe scale normalization (`1.06 → 1`) for hero covers without hiding above-the-fold media.
     - `clip`: vertical top-down `clip-path` inset + subtle scale normalization for below-the-fold media.
     - `clip-horizontal`: horizontal left-to-right `clip-path` inset + subtle scale normalization applied selectively to secondary frames in `AsymmetricMedia` spreads.
   - Detailed case study UI screenshots never receive continuous liquid distortion so product interfaces remain sharp and readable.
4. **Coordinated Project-to-Project Transitions (`NextProjectSection` + `TransitionLink` + `ProjectRouteCurtain`)**
   - Hovering the Next Project preview engages subtle liquid displacement; activating the link flows seamlessly into the existing bounded-duration `ProjectRouteCurtain` route transition without introducing competing navigation overlays or breaking browser Back/Forward navigation.

---

## 2. File & Component Locations

### GLSL Shaders (`src/shaders/`)

- `src/shaders/image-distortion.vert` — Minimal clip-space fullscreen-quad vertex shader (`PlaneGeometry(2, 2)`).
- `src/shaders/image-distortion.frag` — Aspect-ratio-preserving `object-fit: cover` liquid pointer distortion + velocity ripple + transient RGB chromatic accent + safe UV clamping + Three.js `#include <colorspace_fragment>`.
- `src/shaders/image-transition.frag` — Dual-texture image-to-image directional wave/displacement shader with independent cover UVs for outgoing/incoming textures and transient mid-transition chromatic split.

### Core Utilities & Types (`src/types/effects.ts`, `src/lib/effects/`)

- `src/types/effects.ts` — Strongly typed configuration, lifecycle state machine, policy, pointer snapshot, and UV transform contracts.
- `src/lib/effects/effect-config.ts` — Centralized `imageEffectsConfig`, per-surface presets (`SURFACE_EFFECT_PRESETS`), `resolveImageEffectPolicy` (reusing Phase 8.1's `selectInitialQualityTier`), and `transitionPreviewLifecycle` finite-state reducer.
- `src/lib/effects/capability.ts` — Session-cached wrapper over Phase 8.1's `probeBrowserThreeCapabilities` (probes WebGL at most once per page session).
- `src/lib/effects/pointer-state.ts` — Allocation-free, frame-rate-independent damped pointer position/velocity/hover tracker (`createPointerVelocityTracker`) with automatic rest settling (`isSettled`).
- `src/lib/effects/texture-cache.ts` — `BoundedTextureLru`, `ShaderTextureCache` (max `10` entries, reference-count pinning, request deduplication, preview-sized `/_next/image` URL optimization), and `createAsyncRequestGuard` monotonic race guard.
- `src/lib/effects/shader-material.ts` — Synchronized GLSL exports (verified automatically by `tests/effects.test.ts`), `computeCoverUvTransform`, `createImageDistortionMaterial`, `createImageTransitionMaterial`, and `createNeutralFallbackTexture`.

### Components & Styles (`src/components/effects/`, `src/styles/image-effects.css`)

- `src/components/effects/EffectFallback.tsx` — Baseline Next.js `<Image>` renderer with blur placeholder & matte error recovery.
- `src/components/effects/DistortionImage.tsx` — Reusable interactive image component supporting configurable intensity, sensitivity, duration, variant, quality mode, fallback behavior, and on-demand WebGL mount/dispose.
- `src/components/effects/LiquidImageCanvas.tsx` — Dynamically imported (`ssr: false`) single-quad WebGL renderer for `DistortionImage`.
- `src/components/effects/ProjectHoverPreviewShader.tsx` — Dynamically imported (`ssr: false`) single-context WebGL shader preview layered cleanly inside `ProjectPreviewProvider`.
- `src/components/effects/ImageReveal.tsx` — Editorial reveal wrapper connected to the centralized `caseStudyReveals` switch and GSAP ScrollTrigger `MediaReveal`.
- `src/styles/image-effects.css` — Layer opacity transitions, reduced-motion disables, and Work Grid hover arrow micro-motion.

---

## 3. Integrations With Existing Portfolio Components

- **Homepage Selected Work (`/`)**: `ProjectPreviewProvider` wraps `SelectedWork` and lazily activates `ProjectHoverPreviewShader` on first desktop hover while preserving the existing `ProjectPreviewImage` reel underneath, `CursorProvider`'s circular `"View"` cursor, and mobile/reduced-motion `4:3` visible thumbnails.
- **Work Archive (`/work`)**:
  - _List View_: Shares the exact same `ProjectPreviewProvider` single-context shader preview and cancels previews immediately when switching category filters, toggling views, or navigating via browser history.
  - _Grid View_: `ProjectArchive` enables `interactiveEffect` on `ProjectThumbnail` (rendering `DistortionImage` with `surface="workGridCards"` and subtle directional arrow motion beside the title).
- **Dynamic Case Studies (`/work/[slug]`)**:
  - `MediaReveal` and `createMediaReveal` support `"scale"`, `"clip"`, and `"clip-horizontal"`.
  - `AsymmetricMedia` applies `"clip-horizontal"` to supporting secondary media alongside vertical `"clip"` reveals.
  - `NextProjectSection` wraps its `16:10` cover preview in `<ImageReveal>` + `<DistortionImage surface="nextProject">`.
- **Shared-Image Transition Decision (Section 20)**: Next.js App Router cleanly unmounts page trees between routes and the portfolio already uses the signature Dennis-inspired `ProjectRouteCurtain` (`TransitionProvider` + curved SVG curtain). Rather than introducing fragile cross-route DOM cloning, clicking any project card or Next Project link cleanly settles active hover state via `onNavigateStart` and hands off to `ProjectRouteCurtain`, preserving rock-solid browser Back/Forward behavior and bounded duration.

---

## 4. Configuration & Disabling Individual Effects

All defaults live in `src/lib/effects/effect-config.ts`:

| Property                         | Default              | Purpose                                                                           |
| :------------------------------- | :------------------- | :-------------------------------------------------------------------------------- |
| `enabled`                        | `true`               | Global master switch for all Phase 8.2 shader/image effects                       |
| `effectVariant`                  | `"liquid-chromatic"` | Default variant (`"none" \| "liquid" \| "liquid-chromatic" \| "editorial-scale"`) |
| `hoverDuration` / `exitDuration` | `0.34s` / `0.28s`    | Preview entrance & exit animation durations                                       |
| `transitionDuration`             | `0.52s`              | Image-to-image GLSL transition duration                                           |
| `distortionIntensity`            | `0.018`              | Base fluid UV displacement amplitude (clamped ≤ `0.04`)                           |
| `velocityIntensity`              | `0.014`              | Pointer-velocity ripple amplitude (clamped ≤ `0.03`)                              |
| `rgbIntensity`                   | `0.0026`             | Transient RGB chromatic split (clamped ≤ `0.008`, zero at rest)                   |
| `pointerSensitivity`             | `0.85`               | Pointer delta responsiveness multiplier                                           |
| `qualityMode`                    | `"auto"`             | Reuses Phase 8.1 device/WebGL/hardware tiering                                    |
| `mobilePolicy`                   | `"fallback"`         | Keeps touch-primary devices on pure optimized `<Image>`                           |
| `textureCacheLimit`              | `10`                 | Maximum GPU textures cached concurrently in LRU store                             |
| `edgeMargin`                     | `0.004`              | UV boundary clamp preventing black bands or edge repetition                       |
| `maxDpr`                         | `2`                  | Maximum backing-store pixel ratio for shader canvases                             |

### How to Disable Effects

- **Disable everything globally**: set `enabled: false` in `src/lib/effects/effect-config.ts`.
- **Disable one surface individually**: flip any flag inside `imageEffectsConfig.surfaces`:
  - `hoverPreview: false` — reverts Homepage & `/work` List previews to pure CSS vertical reel.
  - `workGridCards: false` — reverts `/work` Grid cards to pure CSS scale hover.
  - `nextProject: false` — reverts case study Next Project preview to standard `<Image>` hover.
  - `caseStudyReveals: false` — disables ScrollTrigger masked reveals (media displays immediately).
- **Disable chromatic aberration only**: set `effectVariant: "liquid"` or `rgbIntensity: 0`.

---

## 5. Asset Requirements & Texture Management

- All project imagery continues to be resolved exclusively through the centralized asset & project registries (`src/config/assets.ts`, `src/content/projects/*`).
- Local static assets requested by WebGL shaders automatically map through `/_next/image?url=...&w=<bucket>&q=85` (`640px`–`1080px` buckets, aligned with `next.config.ts` allowed `images.qualities`) with automatic fallback to the raw asset path if image optimization is unavailable — preventing oversized full-resolution downloads inside `400px` hover previews and sharing the browser HTTP cache with Next.js `<Image quality={85}>`.
- Textures use `THREE.SRGBColorSpace`, `ClampToEdgeWrapping`, `LinearFilter`, and `generateMipmaps = false` for sharp UI typography and minimal VRAM footprint.
- `BoundedTextureLru` pins actively rendered textures (`pin()` / `release()`) so LRU eviction never disposes a texture currently bound to an active uniform.
- Monotonic `createAsyncRequestGuard` tokens cancel stale in-flight texture loads on rapid zig-zag hovering so wrong-project images never flash.

---

## 6. Performance, Fallback & Accessibility Behavior

- **Zero Above-the-Fold Overhead**: Both `ProjectHoverPreviewShader` and `LiquidImageCanvas` are code-split via `next/dynamic({ ssr: false })` and mounted **only on desktop pointer hover** — `0` WebGL contexts are created on initial load of `/work` or `/work/[slug]`, and `/` never competes with Phase 8.1's `#signature-form` 3D sculpture.
- **Zero Idle GPU Spin**: All `requestAnimationFrame` loops pause automatically whenever a preview is hidden, the document tab is hidden (`visibilitychange`), or damped velocity/hover has settled (`isSettled === true`).
- **Explicit Cleanup**: Every unmount kills GSAP tweens, cancels `rAF`, disconnects `ResizeObserver`, unsubscribes pointer listeners, disposes geometry/material/textures, calls `renderer.dispose()`, and invokes `WEBGL_lose_context` strictly on its own context (never touching Phase 8.1's scene).
- **Resilient Fallbacks**: Unsupported WebGL, `webglcontextlost`, shader compilation errors, Save-Data, low-power devices, or texture fetch failures automatically keep `<EffectFallback>` (`<Image>`) or the DOM `.project-preview-reel` visible with zero blank frames.
- **Accessibility & Reduced Motion**:
  - Every project remains a semantic `<TransitionLink>` with crisp focus-visible rings and descriptive `<Image alt="...">`.
  - All decorative shader canvases carry `aria-hidden="true"`, `role="presentation"`, `tabIndex={-1}`, and `pointer-events: none`.
  - Under `prefers-reduced-motion: reduce`: liquid distortion, RGB shifts, floating pointer previews, and scroll mask animations are disabled immediately while preserving all thumbnails, project info, and navigation.

---

## 7. Attribution

All GLSL shaders (`src/shaders/*.vert`, `src/shaders/*.frag`), texture management, pointer damping, and React/Three.js integrations are **100% original implementations** authored specifically for this portfolio using MIT-licensed `three`, `gsap`, and `next`. No third-party shader snippets or proprietary portfolio assets were copied.
