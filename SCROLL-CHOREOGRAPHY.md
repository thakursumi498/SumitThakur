# Scroll Choreography & Storytelling Architecture (`SCROLL-CHOREOGRAPHY.md`)

Phase 8.3 establishes a cohesive, scroll-driven storytelling system across Sumit Thakur's personal portfolio using GSAP ScrollTrigger, SplitText, and the existing single-instance Lenis smooth-scroll foundation — pairing immersive moments with calm, readable editorial sections while keeping the visitor in full control of scrolling.

---

## 1. Scroll Choreography Narrative & Pacing

The homepage follows an intentional alternating rhythm using strictly the established portfolio palette (`#999D9E`, `#FFFFFF`, `#1C1D20`, `#F1F1F1`, `#455CE9`):

1. **Fullscreen Hero (`#999D9E`)**: Portrait parallax, scroll-velocity-reactive `HeroNameMarquee` (with WCAG Pause/Play control), and animated wireframe globe.
2. **Editorial Introduction (`#FFFFFF`)**: Calm, readable typographic positioning + circular magnetic `About me` CTA.
3. **Signature 3D Interlude (`#1C1D20`)**: Phase 8.1 sculptural ST monogram driven cleanly via `ScrollSceneController` (offscreen `IntersectionObserver` pause).
4. **Selected Work Rows (`#FFFFFF`)**: Minimal typographic project list paired with Phase 8.2 single-context WebGL floating preview transitions.
5. **Horizontal Project Showcase (`#F1F1F1`)**: Phase 8.3 signature horizontal editorial reel presenting all 6 verified published projects (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`) with generous imagery, short verified descriptions, live progress readout, and direct case study links.
6. **Global Footer (`#1C1D20`)**: High-contrast contact invitation, availability indicator, and live local time.

---

## 2. Architecture & Component Locations

### Core Motion Configuration & Math (`src/types/motion.ts`, `src/lib/motion/`)

- `src/types/motion.ts` — TypeScript definitions for responsive motion tiers, choreography configuration, and horizontal track metrics.
- `src/lib/motion/scroll-config.ts` — Centralized `scrollChoreographyConfig` extending existing `MOTION_TOKENS` (`revealDuration`, `revealDistance`, `staggerDuration`, `scrubIntensity`, `parallaxIntensity`, `horizontalShowcaseEnabled`, `stickySectionsEnabled`, `caseStudyProgressEnabled`, `servicesScrollHighlightEnabled`, `mobileMotionPolicy`, `reducedMotionPolicy`).
- `src/lib/motion/scroll-measurements.ts` — Pure layout measurement helpers: `computeHorizontalTravel`, `computeHorizontalProgress`, `resolveActiveHorizontalCardIndex`, `computeHorizontalCardOffset`, `computePinScrollTargetY`, and `computeOverscanParallaxScale`.
- `src/lib/motion/motion-preferences.ts` — Deterministic responsive policy resolver (`resolveResponsiveMotionTier`, `resolveResponsiveMotionPolicy`).

### Motion Components (`src/components/motion/`, `src/styles/scroll-choreography.css`)

- `src/components/motion/HorizontalShowcase.tsx` — Signature horizontal project reel (`#project-showcase`) with desktop GSAP `matchMedia` pinning, mobile/tablet native swipeable horizontal scroll, synchronized progress indicator, Prev/Next buttons, step dots, and keyboard focus tracking.
- `src/components/motion/RevealHeading.tsx` — Semantic masked heading reveal (`h1`–`h4`, `"up" | "down" | "left"`, GSAP 3.15 `SplitText` with `waitForFontsReady`, `autoSplit: true`, `aria: "none"`, clean DOM revert on unmount).
- `src/components/motion/ParallaxMedia.tsx` — Reusable overscan-safe `<Image>` parallax component computing safe scale via `computeOverscanParallaxScale` so edges never expose blank gaps.
- `src/components/motion/StickySection.tsx` — Native CSS `position: sticky` editorial wrapper with viewport max-height safety and centralized `stickySectionsEnabled` toggle.
- `src/components/motion/ScrollProgress.tsx` — Minimal 2px GPU `scaleX` reading progress indicator mounted selectively on long-form Case Studies (`/work/[slug]`).
- `src/components/motion/index.ts` — Unified barrel also re-exporting existing non-duplicate primitives (`Reveal`, `SectionTransition`, `Marquee`) from `src/components/animations/`.

---

## 3. Horizontal Showcase Implementation

- **Measured Travel (Zero Hardcoding)**: Desktop pinning calculates `travelPx = computeHorizontalTravel(track.scrollWidth, viewport.clientWidth).travelPx` dynamically inside function-based GSAP values (`x: () => -measureTravel()`, `end: () => "+=" + measureTravel()`) with `invalidateOnRefresh: true` and `anticipatePin: 1`. If the track fits within the viewport (`travelPx <= 12`), no pinning is applied.
- **Responsive Progressive Enhancement**:
  - _Desktop (`>= 1024px`, fine pointer, non-reduced)_: Controlled vertical-scroll-driven horizontal pinning via `gsap.matchMedia()`.
  - _Tablet (`768px–1023px`), Mobile (`< 768px`), Touch-Primary & Reduced Motion_: Zero ScrollTrigger pinning — renders a native `overflow-x: auto; scroll-snap-type: x mandatory` horizontal gallery with synchronized progress bar and Prev/Next scrolling.
- **Accessible Navigation**: Previous/Next buttons, project step dots, and keyboard `Tab` focus on offscreen cards map cleanly to either Lenis pinned vertical scroll targets (`computePinScrollTargetY`) or native `viewport.scrollTo` without ever fighting ScrollTrigger or trapping scroll.

---

## 4. Sticky Sections & Cross-Page Choreography

- **About Page (`/about`)**: `AboutPortraitSection` enables native CSS `position: sticky` on `.about-portrait-col` at desktop (`>= 1024px`) with `max-height: calc(100dvh - 8.5rem)` so the editorial portrait anchors smoothly alongside the scrolling introduction, identity details, signature, and actions — stacking naturally on tablet/mobile. Existing `AboutPageCoordinator` sticky chapter bar & reading progress remain preserved.
- **Services Page (`/services`)**: `ServicesAccordion` adds a passive desktop ScrollTrigger highlight (`data-scroll-focus="true"`) rendering a subtle Electric Blue left accent rail & row index emphasis as each discipline enters the reading viewport. It **never** auto-expands, collapses, or shifts user-controlled accordion panels.
- **Case Studies (`/work/[slug]`)**: `ProjectCaseStudyController` mounts a minimal 2px fixed-top Electric Blue reading `ScrollProgress` bar tied strictly to the case study `<article>` (hidden in print), paired with existing `ProjectCaseStudy` entrance, `MediaReveal` (`scale` / `clip` / `clip-horizontal`), overscan-safe `ParallaxMedia`, and `NextProjectSection`.

---

## 5. Lenis, ScrollTrigger Refresh & Scroll Restoration

- **Single Authoritative Engine**: Reuses the existing single `SmoothScrollProvider` Lenis instance (`lerp: 0.095`, `autoRaf: false`, `syncTouch: false`) driven exclusively by GSAP's ticker — zero duplicate RAF loops or smooth-scroll libraries.
- **Coalesced Refresh Strategy**: `bindGlobalAnimationLifecycle` (`src/lib/animations/lifecycle.ts`) coalesces width-change `resize`, `orientationchange`, `document.fonts.ready`, and `"portfolio:layout-settled"` events (from accordion toggles & project filtering) through a single debounced `refreshScrollTrigger()` call, while `HorizontalShowcase` observes track size changes with `ResizeObserver`.
- **Pinned-Section Scroll Restoration**: `resolveDestinationScroll` (`src/lib/animations/scroll.ts`) calls `refreshScrollTrigger(true)` _before_ restoring saved `popstate` scroll offsets so routes containing ScrollTrigger pin spacers (such as Homepage `HorizontalShowcase`) restore to exact saved vertical positions on browser Back/Forward without jumps.

---

## 6. WebGL & Image Shader Coordination

- **Phase 8.1 3D Scene (`#signature-form`)**: Keeps clean unidirectional ownership (`ScrollSceneController` writes `scrollRef.current.progress` while R3F `useFrame` reads it) and pauses WebGL completely via `IntersectionObserver` once scrolled offscreen — so `#signature-form` consumes `0%` GPU while the visitor explores `#selected-work` or `#project-showcase`.
- **Phase 8.2 Image Shaders**: Cards inside the pinned `HorizontalShowcase` intentionally use crisp optimized `<Image>` + subtle CSS transform zoom instead of per-card WebGL canvases or floating pointer previews, avoiding GPU contention and pointer-coordinate conflicts during pinned horizontal travel.

---

## 7. Accessibility & Reduced-Motion Fallbacks

- Essential headings and body content are visible immediately in SSR HTML — never hidden behind `opacity: 0` before hydration.
- Under `prefers-reduced-motion: reduce`: Lenis smooth scroll disables cleanly, desktop pinning reverts to native horizontal scroll, SplitText heading reveals and parallax are skipped, and Services scroll highlights disable immediately while preserving every semantic link, heading level, and keyboard control.
- Same-page `#anchor` navigation uses `scrollToAnchor` with dynamic sticky-header offsets and focus management.

---

## 8. Disabling Features Individually

All Phase 8.3 choreography toggles live in `src/lib/motion/scroll-config.ts`:

- Disable all Phase 8.3 enhancements globally: `enabled: false`
- Revert Horizontal Showcase to native horizontal gallery on desktop: `horizontalShowcaseEnabled: false`
- Disable desktop sticky editorial sections (including About sticky portrait): `stickySectionsEnabled: false`
- Hide the case study top reading progress line: `caseStudyProgressEnabled: false`
- Disable passive Services scroll focus rail: `servicesScrollHighlightEnabled: false`

---

## 9. Known Limitations

- Desktop pinned horizontal scrolling requires `>= 1024px`, fine pointer (`(hover: hover) and (pointer: fine)`), and `prefers-reduced-motion: no-preference`; touch-primary laptops/tablets intentionally fall back to native horizontal swipe scrolling so touch gestures are never hijacked.
- Deep-link hash navigation directly into `#project-showcase` lands cleanly at the start of the showcase (`01 / 06`); jumping to a specific card inside the reel is performed via the accessible step dots, Prev/Next buttons, or keyboard Tab focus.
