# WebGL & Signature 3D Experience Architecture (Phase 8.1)

This document details the Three.js + React Three Fiber sculptural 3D experience integrated into Sumit Thakur's personal portfolio.

---

## 1. Architecture & Scene Placement

### Placement Decision: Homepage Sculptural Interlude (`#signature-form`)

The 3D experience lives inside a dedicated dark Charcoal (`#1C1D20`) architectural interlude (`SignatureShowcaseSection`) positioned directly between `HomeIntroduction` (`#FFFFFF`) and `SelectedWork` (`#FFFFFF`) on `/`:

1. **Preserves the Homepage Hero**: Keeps the fullscreen studio portrait, moving `Sumit Thakur —` marquee, and lightweight animated SVG wireframe globe 100% untouched and unobstructed.
2. **Zero Above-the-Fold WebGL Cost**: Uses `next/dynamic({ ssr: false })` gated by a `280px` proximity `IntersectionObserver`, so the lazy Three.js/R3F chunk does **not** download or execute during initial above-the-fold hero render.
3. **Editorial Cadence**: Creates an alternating gallery rhythm across the homepage (`#999D9E` Hero → `#FFFFFF` Introduction → `#1C1D20` Sculptural 3D Form → `#FFFFFF` Selected Work → `#1C1D20` Signature Footer).

### Component & Utility Map

- `src/types/three.ts` — Strongly typed capability signals, quality specs, configuration, and mutable animation refs.
- `src/lib/three/scene-config.ts` — Single centralized configuration (`threeSceneConfig`).
- `src/lib/three/capability.ts` — Deterministic hardware/WebGL capability classifier (`selectInitialQualityTier`, `downgradeQualityTier`, `probeBrowserThreeCapabilities`).
- `src/lib/three/asset-loader.ts` — Procedural brushed-metal roughness `CanvasTexture` generator, local asset path validator (`isSafeLocalThreeAssetPath`), and GPU resource disposer (`disposeThreeResources`).
- `src/components/three/SignatureShowcaseSection.tsx` — Client boundary orchestrating proximity lazy loading, visibility frame-loop pausing, error boundary, static fallback cross-fade, and accessible `Pause motion` / `Resume motion` toggle.
- `src/components/three/SceneCanvas.tsx` — Dynamically imported R3F `<Canvas>` with `ACESFilmicToneMapping`, responsive camera framing, visibility/tab-aware `frameloop`, and `webglcontextlost` fallback handling.
- `src/components/three/SignatureSculpture.tsx` — Original procedural ST Monogram sculpture, PBR materials, explicit `.dispose()` cleanup, single unified `useFrame` loop, and non-oscillating frame-time monitor.
- `src/components/three/SceneEnvironment.tsx` — Procedural studio PMREM cubemap (`<Environment frames={1}>` + `<Lightformer>` softboxes; zero remote HDR downloads).
- `src/components/three/SceneLighting.tsx` — Restrained real-time light rig (ambient fill, key directional, `#455CE9` rim directional, and subtle kick point light on `high`/`medium` tiers; zero shadow maps).
- `src/components/three/PointerInteraction.tsx` — Passive container-scoped desktop pointer normalizer writing directly to mutable ref (disabled on touch devices).
- `src/components/three/ScrollSceneController.tsx` — GSAP ScrollTrigger bridge writing normalized `0..1` scroll progress to a mutable ref without competing with R3F `useFrame`.
- `src/components/three/SceneQualityProvider.tsx` — Scoped quality tier & pause state context.
- `src/components/three/SceneFallback.tsx` — Instantaneous studio-lit procedural SVG ST Monogram fallback (`0 KB` external images, `0.00 CLS`).
- `src/components/three/SceneErrorBoundary.tsx` — Scoped React error boundary failing gracefully to `SceneFallback`.

---

## 2. Sculpture Design, Materials & Licensing

- **Concept**: Interlocking procedural **ST Monogram** representing Sumit Thakur:
  - **Brushed Satin Chrome `"S"` Ribbon**: 12-point 3D centripetal `CatmullRomCurve3` swept via `TubeGeometry` with precision hemisphere end-caps weaving gently through Z-depth.
  - **Anodized Satin Gunmetal Titanium `"T"`**: Chamfered rounded-rectangle `ExtrudeGeometry` crossbar and vertical spine interlocked symmetrically behind the S crossover.
  - **Cobalt Orbital Framing Ring**: Precision thin `TorusGeometry` with restrained Electric Blue (`#455CE9`) rim specular reflection.
- **Asset Sources & Licensing**: **100% original procedural code** (geometry, brushed-metal `CanvasTexture`, studio `Lightformer` PMREM environment, and static SVG fallback). Zero downloaded third-party 3D models, zero remote HDRIs, and zero external license liabilities.

---

## 3. Quality Tiers, DPR Policy & Fallback Behavior

Tier selection in `src/lib/three/capability.ts` inspects actual WebGL2/WebGL1 support, `prefers-reduced-motion`, `Save-Data`, `hardwareConcurrency`, `deviceMemory`, software renderer hints (`SwiftShader` / `llvmpipe`), and primary pointer type (never screen width alone):

| Tier           | Target Hardware                                                                                                       |   DPR Cap   | Antialias | Material                           |  Brushed Map  | Env Res |
| :------------- | :-------------------------------------------------------------------------------------------------------------------- | :---------: | :-------: | :--------------------------------- | :-----------: | :-----: |
| **`high`**     | Desktop WebGL2, >4 cores & >4 GB RAM                                                                                  | `[1, 1.75]` |    Yes    | `MeshPhysicalMaterial` (clearcoat) | Yes (`256px`) |  `256`  |
| **`medium`**   | Mid-tier desktop / WebGL1 / ≤4 cores                                                                                  | `[1, 1.35]` |    Yes    | `MeshPhysicalMaterial`             |      No       |  `128`  |
| **`low`**      | Mobile touch (`simplified` policy), low-end desktop, software renderer                                                | `[1, 1.25]` |    Yes    | `MeshStandardMaterial`             |      No       |  `64`   |
| **`fallback`** | WebGL disabled/unsupported, `prefers-reduced-motion`, `Save-Data`, `mobilePolicy: "static-fallback"`, or context loss |     N/A     |    N/A    | Static SVG `<SceneFallback />`     |      N/A      |   N/A   |

- **Adaptive Non-Oscillating Degradation**: If sustained average frame time exceeds `42 ms` (`< 24 fps`) over a `2.5s` sample window, `SignatureSculpture` steps down quality cleanly at most once (`maxAutoDowngrades: 1`).
- **Frame-Loop Pausing**: Switches from `frameloop="always"` to `frameloop="demand"` whenever scrolled offscreen, when `document.hidden === true`, or when the user activates **Pause motion**.

---

## 4. Measured Performance Impact

Measured against the production build (`npm run build`, Next.js `16.5.1` Turbopack):

- **Lazy 3D JS Chunk Size**: `975.1 KB` raw / **`262.8 KB` gzip** (`three` + `@react-three/fiber` + `@react-three/drei`), split into a dedicated async dynamic chunk.
- **Initial Above-the-Fold `/` Impact**: **`0 KB`** downloaded before scrolling toward `#signature-form` (`0` occurrences in initial SSR HTML; verified in Chrome DevTools Network waterfall).
- **Reduced-Motion Users**: **`0 KB`** Three.js JS downloaded; static SVG fallback renders immediately with `0` WebGL contexts.
- **Draw Calls / Complexity**: `6` meshes (`T` crossbar, `T` spine, `S` ribbon, `2` end-caps, `1` orbital ring), `0` shadow-map passes, `1` one-shot PMREM environment pass (`frames={1}`), `0` post-processing passes.
- **Cold-Load Homepage Trace (`1440×900`)**: LCP **`954 ms`**, CLS **`0.00`**.
- **Desktop Lighthouse (`/`)**: **Accessibility 100 · Best Practices 100 · SEO 100 · Agentic Browsing 100** (`58 passed / 0 failed`).

---

## 5. Configuration, Disabling & Custom GLB Replacement

All runtime controls reside in `src/lib/three/scene-config.ts` (`threeSceneConfig`):

- **Disable WebGL Globally**: Set `threeSceneConfig.enabled = false` (renders `<SceneFallback mode="static" />` cleanly with zero layout impact; pass `<SignatureShowcaseSection omitWhenDisabled />` on `/` to omit the section completely).
- **Force Static Fallback on Mobile**: Change `threeSceneConfig.mobilePolicy = "static-fallback"`.
- **Tune Lighting / Motion / Accent**: Edit `materials`, `interaction`, `idleMotion`, `scrollMotion`, `camera`, or `accentColor` directly in `src/lib/three/scene-config.ts`.
- **Replace Procedural Geometry with an Approved Local GLB**:
  1. Place an optimized, originally authored or properly licensed `.glb` file under `public/models/<name>.glb` (validated via `isSafeLocalThreeAssetPath`).
  2. Replace the procedural mesh group in `SignatureSculpture.tsx` with Drei's `useGLTF("/models/<name>.glb")`, keeping the exact same `rootGroupRef`, PBR material overrides, `useFrame` animation owner, and `.dispose()` cleanup.

---

## 6. Known Limitations

1. **Upstream `THREE.Clock` Deprecation Notice**: `three@0.187.0` logs a single console warning when `@react-three/fiber@9.8.2` instantiates its internal `THREE.Clock` (`THREE.Clock: This module has been deprecated. Please use THREE.Timer instead.`). This originates inside R3F's internal store and has zero functional or performance impact; it will disappear automatically in a future `@react-three/fiber` patch.
2. **Existing Animated Wireframe Globe Preserved**: The lightweight SVG wireframe globe inside `HomeHero` was intentionally preserved untouched rather than running two simultaneous WebGL contexts.
3. **Browser WebGL Context Limits**: Navigating away from `/` cleanly unmounts the canvas and disposes all procedural geometries, materials, and canvas textures so repeated back/forward navigation never accumulates active WebGL contexts.
