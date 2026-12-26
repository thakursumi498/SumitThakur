# Motion System Architecture — Sumit Thakur Portfolio

This document defines the unified cinematic motion language, tokens, animation ownership, GSAP/Lenis/WebGL lifecycle, reduced-motion guarantees, and safe authoring conventions finalized in **Phase 8.5**.

---

## 1. Motion Design Principles

- **Fast feedback, calm entrances, purposeful reveals.** Functional state changes (button presses, focus rings, form validation, command palette opening, copy confirmations) feel crisp and immediate (`80–250ms`). Editorial headings and layout reveals settle calmly (`500–850ms`) without delaying readability.
- **Functional vs. Decorative Motion:**
  - _Functional motion_ communicates UI state, focus, or spatial continuity (accordion expansion, route curtain handoff, copy confirmation toast, keyboard card nudge). Functional states remain clear even under reduced motion.
  - _Decorative motion_ reinforces creative craft (marquees, wireframe globe rotation, signature 3D sculpture idle float, GLSL hover ripple, magnetic attraction, wordmark flourish). All decorative motion is strictly optional, visibility-paused when offscreen/hidden, and disabled under reduced motion.
- **Restraint over noise:** Never animate every element simultaneously; establish one clear focal movement per viewport.

---

## 2. Approved Motion Tokens

Single source of truth: `src/lib/animations/config.ts`, `src/lib/animations/easings.ts`, synchronized with CSS custom properties in `src/styles/tokens.css`, `src/lib/motion/scroll-config.ts`, and `src/lib/interactions/interaction-config.ts`.

### Durations

| Category               | Token (`MOTION_TOKENS.durations`) | CSS Token (`tokens.css`)                              | Value             | Primary Use                                                |
| ---------------------- | --------------------------------- | ----------------------------------------------------- | ----------------- | ---------------------------------------------------------- |
| Instant feedback       | `instant`                         | `--duration-instant`                                  | `0.10s` (`100ms`) | Button press, focus ring snap                              |
| Small microinteraction | `fast`                            | `--duration-fast`                                     | `0.18s` (`180ms`) | Icon nudges, pill state toggles                            |
| Hover / standard       | `normal` / `standard`             | `--duration-normal`                                   | `0.30s` (`300ms`) | Link underlines, hover fills, cursor morph                 |
| Component state        | `medium`                          | `--duration-medium`                                   | `0.45s` (`450ms`) | Accordions, filter views, preview slides                   |
| Editorial reveal       | `reveal` / `slow`                 | `--duration-slow`                                     | `0.72s` / `0.70s` | SplitText headings, masked media, staggered lists          |
| Cinematic / route      | `cinematic` / `pageTransition`    | `--duration-cinematic` / `--duration-page-transition` | `0.95s` (`950ms`) | Curved SVG route curtain (`0.46s` cover + `0.49s` uncover) |

### Approved Easing Presets (No Cartoons / No Elastic Bounce on Production UI)

| Preset           | GSAP (`GSAP_EASINGS`) | CSS (`CSS_EASINGS`)              | Use                                                         |
| ---------------- | --------------------- | -------------------------------- | ----------------------------------------------------------- |
| `standard`       | `power2.out`          | `cubic-bezier(0.22, 1, 0.36, 1)` | Fast responsive controls & microinteractions                |
| `entrance`       | `power3.out`          | `cubic-bezier(0.16, 1, 0.3, 1)`  | Editorial text, card & section entrances                    |
| `editorial`      | `power4.out`          | `cubic-bezier(0.2, 0.9, 0.2, 1)` | Masked media reveals & display scale settle                 |
| `cinematic`      | `expo.out`            | `cubic-bezier(0.19, 1, 0.22, 1)` | Hero focal reveals & smooth deceleration                    |
| `magnetic`       | `expo.out`            | `cubic-bezier(0.22, 1, 0.36, 1)` | Critically damped magnetic release (zero elastic overshoot) |
| `smoothInOut`    | `power3.inOut`        | `cubic-bezier(0.65, 0, 0.35, 1)` | Preview reel switches & dividers                            |
| `pageTransition` | `power4.inOut`        | `cubic-bezier(0.76, 0, 0.24, 1)` | Curved SVG route transition & navigation drawer             |
| `linear`         | `none`                | `linear`                         | Deliberately scroll-linked `scrub` & continuous marquees    |

### Spatial & Scroll Constants

- **Staggers:** `textReveal: 0.075s`, `words: 0.045s`, `characters: 0.025s`, `navigation: 0.05s`, `list: 0.06s`.
- **Reveal distance:** `scrollChoreographyConfig.revealDistance = 26px` (halved on simplified/mobile profiles).
- **Parallax intensity (`PARALLAX_STRENGTH_PERCENT`):** `subtle: 6%`, `standard: 10%`, `cinematic: 15%`, always paired with `computeOverscanParallaxScale()` so translated edges never expose container seams.
- **ScrollTrigger defaults:** `start: "top 86%"`, `once: true`, `scrubSmooth: 0.75`.

---

## 3. GSAP Core Architecture

- **Single idempotent plugin registration:** `ensureGsapRegistered()` in `src/lib/animations/gsap.ts` registers `Flip`, `ScrollTrigger`, `SplitText`, and `useGSAP` once per client session and configures `ScrollTrigger.config({ ignoreMobileResize: true, autoRefreshEvents: "visibilitychange,DOMContentLoaded,load" })`.
- **Coalesced refreshes:** All layout/resize/font/hero refresh calls route through `refreshScrollTrigger()` (single-frame `rAF` coalescing) rather than raw synchronous `ScrollTrigger.refresh()`, preventing layout thrash.
- **Single global ticker:** Lenis, `Marquee`, and `AnimatedGlobe` share GSAP's ticker via `addTrackedTickerCallback()`, with `gsap.ticker.lagSmoothing(0)`.
- **Scoped cleanup:** Component animations use `useGSAP(..., { scope, revertOnUpdate: true })` or explicit `gsap.context()` teardown, and `pruneDisconnectedScrollTriggers()` cleans any orphaned triggers on every route transition.

---

## 4. Single Animation Ownership

To eliminate transform/opacity fighting across systems:

- **Wrapper separation:** Hero entrance (`[data-hero-portrait-entrance]`), scroll-out parallax (`[data-hero-portrait-scroll]`), and interactive pointer/hover effects operate on distinct nested DOM wrappers.
- **3D sculpture (`SignatureSculpture.tsx`):** GSAP `ScrollTrigger` writes strictly to `scrollRef.current.progress` (never directly to Three.js mesh properties); a single R3F `useFrame` blends idle float, clamped pointer tilt, and scroll progress.
- **Magnetic buttons (`magnetic.ts`):** Outer hit element remains stationary; only inner visual/label wrappers translate, preventing boundary flicker.
- **CSS vs. GSAP:** Components driven by GSAP avoid competing CSS `transition: transform` on the same animated node; permanent `will-change` declarations (especially `will-change: height` and static hero/image layers) are prohibited.

---

## 5. Route Transition & Preloader Lifecycle

- **Preloader (`PreloaderProvider.tsx`):** Plays once per browser session (`~2.6s` total, bounded `4.8s` failsafe, Escape-dismissible), never waits for optional WebGL chunks, skips immediately on repeat visits or when either OS or manual reduced motion is active, and clears its dedicated `"preloader"` scroll-lock token cleanly.
- **Route Transitions (`TransitionProvider.tsx` + `ProjectRouteCurtain.tsx`):**
  1. Captures scroll origin and acquires `"page-transition"` lock.
  2. Runs curved SVG cover (`0.46s`); reconciles rapid repeated navigation clicks while `"exiting"` by superseding the destination href/title cleanly instead of silently dropping user intent.
  3. Pushes route (`scroll: false`); `SmoothScrollProvider` prunes disconnected triggers, restores Back/Forward offset (recomputing pinned heights first) or jumps to `#hash`/top, and emits `subscribeDestinationScroll`.
  4. Uncovers curtain (`0.49s`), releases scroll lock, removes `inert`, and restores destination heading focus when requested.
  5. Bounded `3200ms` failsafe + `popstate` handler guarantee the page can never remain stuck covered or scroll-locked.

---

## 6. Lenis Smooth Scrolling & ScrollTrigger Strategy

- **Single authoritative instance:** Created in `SmoothScrollProvider.tsx` with `autoRaf: false`, `lerp: 0.095`, `smoothWheel: true`, `syncTouch: false` (native touch scroll preserved), `allowNestedScroll: true`, and `prevent` selector honoring `[data-lenis-prevent]`, modals, and scrollable containers.
- **Reduced motion:** Destroys Lenis cleanly and falls back to passive native scroll listeners (`window.scrollY`).
- **Pinning & Sticky policy:**
  - Native CSS `position: sticky` (`StickySection.tsx`) is used for editorial sidebars, About portrait, and Services navigation with `maxHeight: calc(100dvh - offset - 1.5rem)`.
  - ScrollTrigger pinning is reserved exclusively for desktop (`>= 1024px`, fine pointer, non-reduced) `HorizontalShowcase.tsx` using `gsap.matchMedia()`, dynamic `ResizeObserver` travel measurement, and automatic native snap-scroll fallback on mobile/tablet/reduced motion.

---

## 7. WebGL & Shader Coordination

- **Homepage 3D (`SignatureShowcaseSection.tsx`):** Dynamically imported (`ssr: false`) via proximity `IntersectionObserver` (`280px`), renders on `frameloop="always"` ONLY while visible, active tab, and unpaused (`frameloop="demand"` otherwise), adapts quality tiers monotonically (`high -> medium -> low -> fallback`), and falls back cleanly on `webglcontextlost`.
- **GLSL Image Effects (`DistortionImage.tsx`, `ProjectHoverPreviewShader.tsx`):** Zero idle WebGL contexts at rest; `DistortionImage` mounts on active desktop hover and disposes once settled; `ProjectHoverPreviewShader` shares ONE WebGL context & bounded LRU `ShaderTextureCache` across all rows; monotonic async request guards prevent stale texture flashes during rapid zig-zag hovering.
- **Playground (`/playground`):** Zero WebGL contexts mounted on initial load; `PlaygroundGrid` enforces mutual exclusion (`activeWebglId`) so at most ONE WebGL experiment (`MaterialStudioCanvas` or `DistortionExperiment`) runs at a time. `MaterialStudioCanvas` uses `IntersectionObserver`, `visibilitychange`, and on-demand pause rendering (`0` idle `rAF` callbacks when paused/offscreen/hidden) with full GPU + `WEBGL_lose_context` disposal.

---

## 8. Global Reduced-Motion Policy

Controlled centrally via `useReducedMotion()` (`resolveEffectiveReducedMotion(systemReduced, userPref)`):

- OS `prefers-reduced-motion: reduce` is live-subscribed via `useMediaQuery()` and can **never** be weakened by the manual toggle.
- Manual `"Motion: Reduced"` (`data-motion-preference="reduced"` on `<html>`) propagates uniformly across:
  - `AnimationProvider` / `useDeviceCapabilities` (`motionProfile = "reduced"`)
  - `MotionProvider` (`<MotionConfig reducedMotion="always">`)
  - `SmoothScrollProvider` & `src/lib/animations/scroll.ts` (destroys Lenis; instant programmatic & anchor jumps)
  - `PreloaderProvider` & `TransitionProvider` (instant navigation, zero preloader flash)
  - `CursorProvider`, `Magnetic`, `Marquee`, `useGlobeAnimation`, `Three.js`, `DistortionImage`, `HorizontalShowcase`, `SignatureInteraction`, and `Playground`
  - Global CSS rules in `src/styles/animations.css`, `src/styles/globe.css`, and `src/styles/microinteractions.css`.

---

## 9. Typography Reveal & Descender Safety

- Both `createSplitTextReveal()` (`src/lib/animations/text.ts`) and `RevealHeading.tsx` wait for `document.fonts.ready`, use `autoSplit: true` and `aria: "none"`, fail open if initialization throws or on deep-hash jumps, and release SplitText mask clipping (`overflow: "visible"` on `self.masks`) once a `once` reveal completes so descenders (`g`, `p`, `y`) and punctuation never clip on Safari, Chrome, or Firefox.

---

## 10. Cleanup & Authoring Checklist for Future Animations

Before adding any new animation:

1. Import durations and easings from `MOTION_TOKENS` / `GSAP_EASINGS` — never hardcode `"elastic.out"` or duplicate timing constants.
2. Scope GSAP effects with `useGSAP({ scope, revertOnUpdate: true })` and call `refreshScrollTrigger()` instead of raw `ScrollTrigger.refresh()`.
3. Pause any continuous loop (`rAF`, Three.js, ticker) when offscreen (`IntersectionObserver`), tab hidden (`visibilitychange`), or reduced motion is enabled.
4. Keep underlying semantic HTML (`<h1>`–`<h4>`, `<Image>`, `<a>`, `<button>`) immediately readable and interactive even if JS or WebGL fails.
5. Never attach `will-change: height` or leave permanent `will-change` on static resting elements.
6. Verify keyboard operability, focus visibility, and reduced-motion behavior before shipping.

---

## 11. Known Limitations

- **Live browser verification environment:** Automated live profiling and visual audits were executed in headless/DevTools **Chromium** across desktop (`1024px`, `1440px`, `1920px`) and mobile (`360px`, `390px`, `768px`) viewports; physical iOS Safari, macOS Safari, Firefox, and Android Chrome devices were not directly instrumented in this environment (though `100dvh` fallbacks, `ignoreMobileResize`, `overflow-x: clip`, and post-reveal SplitText mask release are implemented defensively for Safari/mobile compatibility).
- **Audio:** Intentionally disabled (`featureFlags.soundEnabled = false`).
