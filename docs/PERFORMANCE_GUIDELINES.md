# Performance Guidelines

> Status: **Active Engineering Standard (Prompts 05–07 & 09)**. Target smooth, responsive desktop and mobile experiences and strong Core Web Vitals without claiming fixed frame rates on every device class.

---

## 1. Animation & Frame Budget Rules

1. **Single Authoritative RAF Loop**: `Lenis` runs with `autoRaf: false`, ticked strictly by `gsap.ticker`. All continuous motion (`Marquee`, future cursor/magnetic loops) must attach through `addTrackedTickerCallback()` rather than spawning independent `requestAnimationFrame` loops.
2. **GPU-Composited Properties Only**: Animate `transform` (`x`, `y`, `scale`, `scaleX`, `yPercent`) and `opacity` (plus occasional `clip-path` on reveal containers). Never continuously animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
3. **Zero Per-Frame React Re-Renders**: Frequently changing scroll and pointer values (`scrollY`, `targetScroll`, `velocity`, `smoothedVelocity`, `normalizedVelocity`, `progress`, pointer `x`/`y`/`speed`) live inside external subscriptions and refs (`getScrollSnapshot()`, `useScrollSubscription()`, `usePointerPosition()`, direct `gsap.quickTo` inside `CustomCursor`/`Magnetic`/`FloatingPreview`/`PointerParallax`, direct `gsap.set` inside `ScrollProgress`, and direct `dataset.surface` updates inside `SectionTransition`). Discrete slices (`isScrolling`, `isLocked`, `isSmooth`) use `useScrollSelector()`. Single ref-counted `window` pointer listener; lazy `getBoundingClientRect()` caching on `pointerenter`. Live Chrome profiling measured **INP `23ms`** / **CLS `0.00`** during scroll and **LCP `534ms`** on `/` reload.
4. **Offscreen Pause Discipline**: Continuous decorative animations (`Marquee`) automatically pause when outside the viewport via `ScrollTrigger` visibility callbacks.
5. **Coalesced `ScrollTrigger.refresh()`**: Always invoke `refreshScrollTrigger()` (RAF-coalesced) after font load, route switch, or width breakpoint resize — never call `ScrollTrigger.refresh()` on every frame or vertical mobile URL-bar resize (`ignoreMobileResize: true`).
6. **Restrained `will-change` & Zero Blur Bloat**: Avoid permanent `will-change` across large subtrees and avoid Gaussian blur filters on large images or mobile surfaces.
7. **Clear Inline Styles Post-Reveal**: Clear completed `transform`/`opacity`/`clipPath` via conditional `clearProps` (never pass `clearProps: undefined` to GSAP 3.15!) so promoted GPU layers release cleanly once entrance animations complete.

---

## 2. React, Next.js & Asset Optimization

- **Server Components by Default**: Keep route pages, layouts, and static sections as React Server Components; push `"use client"` strictly to interactive or motion leaves.
- **Single Variable Font**: `DM Sans` (`opsz` variable font via `next/font/google`, `display: "swap"`) loads in one WOFF2 file with zero CLS (`CLS: 0.00` verified in Chrome performance trace). Multilingual preloader greetings (Devanagari, Gurmukhi, Japanese) use curated OS fallback stacks rather than downloading extra multi-megabyte font subsets.
- **Preloader Zero-Residue Unmount (Prompt 06)**: Driven by one coordinated GSAP timeline with zero React state updates per greeting step, transient `will-change: transform` strictly during active exit, and complete DOM unmount after completion (leaving zero persistent nodes, zero timers, and zero active loops; `LCP: 525ms`, `CLS: 0.00` verified on `/`).
- **Non-Blocking Coordination**: The preloader never waits indefinitely for below-the-fold images, videos, or external APIs; a bounded fail-safe ceiling (`4800ms`, inline boot guard `3500ms`) guarantees fail-open reveal even on Slow 3G or asset failure.
- **Image & Video Discipline**: Use `next/image` with explicit `aspectRatio` (`MediaFrame`) and accurate `sizes`, lazy load below-the-fold media, and keep `VideoFrame` at `preload="metadata"` with zero unmuted autoplay.
- **Bundle Discipline**: No Three.js, Barba.js, jQuery, or duplicate animation libraries.

---

## 3. Lifecycle & Memory Leak Checklist

Before shipping any new animated page or section, verify:

- `Active Lenis` count remains strictly `1` (or `0` under reduced motion) across multi-route SPA navigations.
- `ScrollTriggers` return to baseline count after navigating away and back (no unbounded accumulation).
- `Tracked Ticker Callbacks` return to baseline count on unmount (zero leaked `gsap.ticker` listeners).
- `SplitText` instances call both `kill()` and `revert()` on cleanup.
- `useScrollLock` tokens release automatically on component unmount and route transition (`clearAllScrollLocks()`).

## Global Navigation Performance Standards (Prompt 10)

- **Zero Per-Frame React Re-Renders**: `NavigationProvider` subscribes to the external scroll snapshot store and updates `scrollFloatingVisible` ONLY when crossing the `140px` / `95px` hysteresis thresholds — never on every scroll frame.
- **Single Coordinated GSAP Timeline**: Opening and closing `NavigationOverlay` run one GPU-composited GSAP timeline (`xPercent`, `opacity`, `scaleX`, plus one lightweight normalized quadratic SVG path curve), killing any active timeline cleanly on rapid toggle interruption.
- **Zero Glassmorphism / Blur Overhead**: Restrained solid `#1C1D20` drawer and flat translucent scrim (`rgba(16, 17, 19, 0.56)`) avoid expensive `backdrop-filter` compositing passes on mobile GPUs.
- **Verified Live Metrics (Prompt 10 Chrome Trace on `/`)**: **LCP `274ms`**, **INP `90ms`** (covering scroll + floating button click + curved SVG drawer open + Tab + Escape close + scroll-to-top), and **CLS `0.00`**.

## Hero Marquee & Layered Parallax Performance (Prompt 12)

- **Zero Per-Frame Layout Reads or React Renders**: `Marquee` measures unit/viewport widths strictly via batched `ResizeObserver` + `document.fonts.ready` (`useMarqueeMeasurement`), reads damped scroll velocity via refs (`useMarqueeVelocity`), and drives horizontal translation solely via `gsap.set(track, { x })` inside GSAP's single authoritative ticker.
- **Offscreen & Background-Tab Auto-Pause**: `useHeroVisibility` (`IntersectionObserver` + `document.visibilitychange`) halts marquee movement automatically when the hero exits the viewport (`[data-marquee-active="false"]`) or when the browser tab becomes hidden, preserving exact loop coordinates.
- **Mobile Motion Simplification**: Mobile/touch profiles disable velocity acceleration (`velocitySensitivity: 0`), disable scroll/pointer portrait parallax, and run a calm `34 px/s` marquee without layout churn.
- **Verified Chrome Performance Trace Metrics (Prompt 12 on `/`)**: **LCP `324 ms`** (cold desktop `150 ms`, cold Slow 4G + 4x CPU mobile `1606 ms`), **INP `39 ms`**, and **CLS `0.00`**.

## Orthographic 3D SVG Globe & Hero Details Performance (Prompt 13)

- **Zero WebGL / Zero Extra RAF Loops**: `AnimatedGlobe` projects 6 longitude paths directly onto existing SVG `<path d="...">` attributes via GSAP's single authoritative ticker (`useGlobeAnimation`); latitude parallels are computed once via `useMemo` and never recalculated per frame.
- **Coordinated Offscreen, Tab-Hidden & Mobile Throttling**: Pauses automatically alongside the marquee when scrolled out of view (`[data-globe-animating="false"]`), when `document.hidden`, during route transitions, or under user pause / reduced motion; runs at half ticker cadence on mobile/simplified profiles.
- **Verified Live Metrics (Prompt 13 on `/`)**: **LCP `294 ms`**, **INP `53 ms`**, **CLS `0.00`**, and **100/100/100/100** Lighthouse (Desktop & Mobile).

## Selected Work & Floating Preview Performance (Prompt 15)

- **Single Shared Portal & Zero Per-Frame React Renders**: `ProjectPreviewProvider` mounts strictly one floating preview portal into `document.body`; X/Y coordinates run exclusively through GSAP `quickTo` subscribed to the external pointer store (`useProjectPreviewPosition`), and vertical image reel transitions run on GPU `yPercent` with `overwrite: "auto"`.
- **Lazy Section-Scoped Preloading (`useProjectImagePreload`)**: Preloads only preview-sized real images once `#selected-work` enters `320px` of the viewport (`IntersectionObserver` + `img.decode()`), protecting Hero LCP and avoiding upfront case-study gallery fetches.
- **Zero Console / GSAP Warning Hygiene**: Replaced `PointerParallax` leave overwrite with `quickX(0); quickY(0);` and preserved `quickTo` tween instances inside `snapTo` — verified **0 errors, 0 warnings** across the entire homepage.
- **Verified Live Metrics (Prompt 15 on `/`)**: **LCP `500 ms`**, **INP `31 ms`**, **CLS `0.00`**, `Lenis: 1`, and **100/100/100/100** Lighthouse (Desktop & Mobile).

## Dedicated Work Archive & GSAP Flip Performance (Prompt 16)

- **Zero Per-Frame Measurement & Single Unified DOM Tree**: `ProjectArchive` reuses the same `<li>` nodes across category filters and List <-> Grid switches (`Flip.getState(..., { simple: true })`), avoiding dual-tree mount thrash, text aspect-ratio warping, or redundant image requests.
- **GSAP `quickTo` Warning-Free Guarantee**: Updated `attachMagneticEffect` (`src/lib/animations/magnetic.ts`) to cleanly kill `quickTo` tweens before spring return and lazily rebind on `pointerenter`, and updated `usePointerParallax.ts` to call `quickX(0); quickY(0);` on leave — verified **0 errors and 0 GSAP warnings** across continuous rapid pointer sweeps.
- **Verified Live Metrics (Prompt 16 on `/work`)**: **LCP `285 ms`**, **INP `143 ms`** (covering live category Flip filter + Grid layout Flip switch), **CLS `0.00`**, `Lenis: 1`, and **100/100/100/100** Lighthouse (**53 / 53 passed, 0 failed** on Desktop & Mobile).

## Storytelling performance

Resolve project references and render static copy on the server. Feature explorer panels mount media on selection. Use native lazy images and user-initiated video with `preload="none"`. A single viewport observer per case study coordinates optional entrances. SVG connectors and CSS layout keep the diagram free of a diagram runtime dependency. Use coalesced ScrollTrigger refresh after disclosure or media changes. See the [Prompt 19 report](./PROMPT_19_REPORT.md) for measured local results and test conditions.

## Prompt 20 production lab measurements

11 December 2026. Chrome 158.0.8127.109 on the local Mac, using the final Next.js 16.5.1 production build over unthrottled localhost. Each page-load row summarizes three fresh browser contexts with reduced motion. The 390 px runs also emulated mobile and touch. Resource Timing reports transferred bytes including response overhead. LCP and CLS came from PerformanceObserver during the initial load, with a quiet observation window after fonts were ready.

| Route and viewport             | Median LCP | LCP range |  CLS | Initial HTML | JavaScript transfer | Total transfer | Initial image/video requests | Long tasks |
| ------------------------------ | ---------: | --------: | ---: | -----------: | ------------------: | -------------: | ---------------------------: | ---------: |
| Work, 1440 px                  |      48 ms |  44–96 ms | 0.00 |     8.17 KiB |          292.66 KiB |     427.74 KiB |                        0 / 0 |          0 |
| StaffSphere, 1440 px           |      80 ms |  48–84 ms | 0.00 |     8.36 KiB |          292.66 KiB |     411.15 KiB |                        0 / 0 |          0 |
| AI Voice Calling Agent, 390 px |      44 ms |  44–84 ms | 0.00 |     8.34 KiB |          288.05 KiB |     392.93 KiB |                        0 / 0 |          0 |

Three separate full-motion desktop StaffSphere → Relay runs measured the first curtain state at 6–7 ms, the destination DOM and scroll ready at 475–480 ms and the curtain removed with scrolling available at 978–981 ms. The 16 ms Event Timing observer captured click durations of 16–24 ms. A desktop wheel sample used 65 frame intervals per run, with a 16.7 ms median and 95th-percentile interval. Those intervals describe the local test display and workload. The production viewport prefetch transferred 5.72 KiB for Relay on each of the three runs. The scoped request check found no sibling case prefetch from StaffSphere.

The route loads have text-led covers and endings. An approved preview uses lazy delivery with responsive image widths, stable aspect ratio and independent transform layers. The development specimen exercises scroll-linked media with an inline SVG. Real media network weight, field LCP and CLS and field INP require a deployed build and representative visitors. The click-to-unlock measurement includes the authored curtain animation. Core Web Vitals field targets are LCP ≤ 2.5 s, CLS ≤ 0.1 and INP ≤ 200 ms. [Web Vitals](https://web.dev/articles/vitals)

Five StaffSphere ↔ Relay round trips in the development build returned one Lenis instance, one tracked ticker callback, zero active locks and no route-local ScrollTriggers after each cycle. Post-GC Chrome counters returned one document, 475 DOM nodes and 753 JavaScript event listeners in all five samples. [Phase 4 completion report](./PHASE_04_COMPLETION_REPORT.md)

---

## Cinematic Project Media (Prompt 18)

- Next `<Image fill>` with precise `sizes`; `priority` only for the cover on `/work/[slug]`; gallery loads the active ±1 slide eagerly, others lazy; thumbnails 96px.
- Cover reveal never hides the LCP image (scale normalization inside an always-visible frame).
- Transform-only animation; no permanent `will-change`; one ScrollTrigger per parallax media; ScrollTrigger refreshes are batched through `refreshScrollTrigger()`.
- Videos: `preload="metadata"`, one decorative loop at a time, pause when hidden/locked/out of view.
- Measured values are recorded in `docs/DEVELOPMENT_PROGRESS.md` (Prompt 18 row) — only real measurements are reported.

---

## About Page & Personal Branding Performance (Prompt 21)

- **Server-First Personal Content**: `src/app/about/page.tsx`, `AboutPage`, `AboutHeroHeading`, `AboutIntroduction`, `PersonalIdentityDetails`, `PersonalWordmark`, `AboutPortraitCaption`, and `AboutSectionTransition` render static HTML on the server; client hydration is scoped strictly to GSAP entrances, `AnimatedGlobe`, portrait parallax/pointer layers, `PersonalSignature`, and magnetic links.
- **Single Reused Globe Engine & Zero Extra Fonts**: `AboutGlobeBadge` mounts strictly **one** `<AnimatedGlobe />` instance sized cleanly via CSS across breakpoints (registering one tracked GSAP ticker callback, automatically paused offscreen, when tab is hidden, or under reduced motion) with zero WebGL and zero extra web font downloads (`PersonalWordmark` reuses the single `DM Sans` variable WOFF2).
- **Verified Live Chrome Measurements (Prompt 21 on `/about`, dev build at `1440×900`, cold reload, cache bypassed)**:
  - **LCP**: `459 ms` (TTFB `207 ms`, Render delay `252 ms`)
  - **CLS**: `0.00` (zero layout shifts on `/about`)
  - **Forced Reflow**: `14 ms` initial measurement during font-ready `SplitText`; zero long tasks blocking input
  - **Lifecycle Diagnostics (verified in `/design-system`)**: `Active Lenis: 1`, `Active Locks: 0`, zero console errors or warnings across `/about` and `/design-system`.
  - **Lighthouse**: **100/100/100/100** (Accessibility, Best Practices, SEO, Agentic Browsing) on Desktop (`54/54`) and Mobile (`55/55`).
  - _Note_: Public `/about` currently runs in text-led mode without a real portrait photo; real portrait transfer weight and image LCP must be re-measured once `public/images/about/portrait.webp` is supplied and approved.

---

## Personal Biography & Editorial Storytelling Performance (Prompt 22)

- **Zero Production Client Draft Leakage**: `src/data/biography.ts` and `src/lib/biography/server.ts` carry `import "server-only"`. With `0` published chapters today, `<BiographySection />` returns `null` on `/about`, adding **zero** extra client DOM nodes, zero ScrollTriggers, and zero draft strings to the public page.
- **GPU-Only Scroll Updates & Scoped Cleanup**: `useBiographyProgress` writes directly via `gsap.set(el, { scaleY })` (zero React state updates per scroll frame); `EditorialImage` locks aspect ratio and explicit `width`/`height` for `0.00` CLS and lazy-loads below-the-fold approved photography through `next/image`; zero permanent `will-change`, zero WebGL, and zero duplicate Lenis instances.
- **Verified Live Chrome Measurements (Prompt 22)**:
  - **Public `/about` (Desktop & Mobile Lighthouse)**: **100/100/100/100** (Accessibility, Best Practices, SEO, Agentic Browsing) — `54/54` Desktop, `55/55` Mobile.
  - **Full 6-Chapter Biography Preview (`/design-system?section=biography`, Chrome Performance Trace at `1440×900`)**:
    - **LCP**: `621 ms` (`TTFB 66 ms`, render delay `555 ms`)
    - **CLS**: `0.00` across full scroll through all 6 chapters, split spreads, full-width image, image pair, dark statement, and conclusion
    - **Forced Reflow**: `40 ms` initial mount measurement (`SplitText` / `ScrollTrigger` setup); **zero** scroll-time layout thrashing during active scrubbing
    - **Runtime Diagnostics**: `Active Lenis: 1`, `Active Locks: 0`, `0` console errors or warnings across `/`, `/work`, `/work/staffsphere`, `/experience`, `/about`, and `/design-system`.
  - _Note_: Full-page trace used lightweight SVG geometry fixtures; transfer size and image decode timing should be re-measured once real approved WebP/AVIF photography is added under `public/images/about/biography/`.

---

## Professional Experience & Career Timeline Performance (Prompt 23)

- **Server-Rendered History & Minimal Client Hydration**: `src/app/experience/page.tsx` (`revalidate = 86400`), `ExperiencePage`, `ExperienceHero`, `ExperienceTimeline`, `ProjectReference`, and `AboutExperiencePreview` render static HTML on the server; client hydration is scoped strictly to `HeroEntrance` and `TimelineMotion`. Zero draft roles, `evidenceId` pointers, or dev fixtures cross into production client bundles.
- **Single-Trigger GPU Progress Beam**: `TimelineMotion` attaches **one** `ScrollTrigger` writing pure GPU `scaleY` (`transform-origin: center top`) directly to `.experience-progress`, with zero per-frame React state updates, zero heavy timeline libraries, zero WebGL/canvas, and zero permanent `will-change`.
- **Verified Live Chrome Measurements (Prompt 23)**:
  - **Public `/experience` Lighthouse (Desktop & Mobile)**: **100 Accessibility / 100 Best Practices / 100 Agentic Browsing** (`52/53` Desktop, `53/54` Mobile — SEO `66` solely due to intentional `noindex, follow` while `0` verified roles are published).
  - **Full Timeline Preview (`/design-system?section=experience`, `1440×900` Chrome Performance Trace)**:
    - **LCP**: **`350 ms`** (`H2.experience-title` — `TTFB 138 ms` + render delay `212 ms`)
    - **CLS**: **`0.00`** (both cold and warm traces, including disclosure expansion)
    - **INP**: **`11 ms`**
    - **Forced Reflow**: `49 ms` warm / `55 ms` cold total dev-hydration measurement (`TimelineMotion.useGSAP` accounts for `~3.9 ms`; zero scroll-time layout thrashing)
    - **Runtime Diagnostics**: `Active Lenis: 1`, `Active Locks: 0`, `0` console errors/warnings across `/experience`, `/design-system`, `/`, `/about`, `/work`, and `/work/staffsphere`.
  - _Note_: Once real verified company logos (`public/images/companies/*`) and approved project thumbnails are added, re-verify image decode transfer weight.

---

## Education, Credentials Gallery & Fullscreen Viewer Performance (Prompt 24)

- **Server-First Sections & On-Demand Modal**: `EducationSection` (single-record mode on public `/about`), `AwardsSection`, `MilestoneShowcase`, and `LearningSection` render static server HTML with zero extra runtime overhead when empty. `CredentialViewer` mounts an isolated keyed session ONLY when opened—zero full-resolution certificate images download until a user opens the viewer.
- **Zero Extra Dependencies**: Reuses existing GSAP `Flip` / `ScrollTrigger`, `lockScroll`, `animateLightboxIn/Out`, and `next/image`—zero external gallery, zoom, or PDF rendering libraries.
- **Verified Live Chrome Measurements (Prompt 24)**:
  - **Public `/about` (with verified `EducationSection` live)**: Lighthouse **100/100/100/100** (Accessibility, Best Practices, SEO, Agentic Browsing — `55/55` Desktop, `56/56` Mobile).
  - **Full Prompt 24 Playground (`/design-system?section=credentials`, `1440×900` Chrome Performance Trace)**:
    - **LCP**: **`447 ms`** (`TTFB 123 ms` + render delay `324 ms`)
    - **CLS**: **`0.00`** on both initial load and rapid interactive GSAP `Flip` category filtering
    - **INP**: **`72 ms`** during GSAP `Flip` category filter switching (`Input delay: 3 ms`, `Processing: 39 ms`, `Presentation: 30 ms`)
    - **Forced Reflow**: **`0` ForcedReflow insights** in both load and interactive traces
    - **Runtime Diagnostics**: `Active Lenis: 1`, `Active Scroll Locks: 0` after opening & closing `CredentialViewer` multiple times.
  - _Note_: Re-measure thumbnail and full-resolution transfer sizes once authentic WebP certificate scans are added under `public/images/credentials/`.

---

## Prompt 25 & Phase 5 Performance Measurements

- **Public `/about`**: Lighthouse Desktop **`100/100/100/100`** (`56/56`), Mobile **`100/100/100/100`** (`57/57`); zero unused Personal Identity client code mounted for unpublished sections (`null` early returns server-side).
- **Full Section 89 Playground (`/design-system?section=personal`, all 30 specimens mounted, Chrome DevTools Performance Trace `1440×900`)**:
  - **LCP**: `813 ms` (`TTFB 283 ms`, Render delay `530 ms`).
  - **CLS**: `0.0722` (Good `< 0.1`; `0.00` during interactive accordion toggles).
  - **INP**: `146 ms` (Good `< 200 ms`; zero ForcedReflow during interactions).
  - **Initial Mount**: `100 ms` total GSAP ScrollTrigger/SplitText setup reflow across all 30 simultaneous specimens.
- Shared `ProjectLightboxProvider`, `FloatingPreview`, `Marquee`, `MediaReveal`, `ParallaxMedia`, and single GSAP/Lenis runtime prevent bundle and RAF duplication.

---

## Prompt 26 Skills & Technology Performance Measurements

- **Optimization Strategy**:
  - Zero third-party icon libraries installed — `TechnologyIcon` uses tiny inline monochrome SVG paths (`fill` + `strokePaths`) and typographic monograms (`0` icon network requests).
  - Pure CSS card/icon hover transitions (zero per-card GSAP timelines or pointer-move React re-renders).
  - Local client search/filtering with single grouped `StaggerReveal` and on-demand `<dialog>` drawer mounting (`TechnologyDetailsDrawer` returns `null` until opened).
  - Server-only `src/data/technologies.ts` and `src/lib/technologies/server.ts` prevent private evidence records and unverified drafts from entering client bundles.
- **Verified Live Chrome Lab Measurements (Prompt 26, local dev build on `http://localhost:3002`)**:
  - **Public `/skills` — Desktop (`1440×900`, unthrottled Chrome Performance Trace)**: **LCP `334 ms`** (TTFB `41 ms`, Render delay `293 ms`), **CLS `0.00`**, `0` console errors, `24/24` requests HTTP `200`.
  - **Public `/skills` — Mobile (`390×844`, 4× CPU throttle, Fast 4G)**: **LCP `1277 ms`** (TTFB `166 ms`, Render delay `1111 ms`), **CLS `0.00`**.
  - **Public `/skills` Lighthouse**: **100 Accessibility / 100 Best Practices / 100 SEO / 100 Agentic Browsing** on both Desktop (`53/53`) and Mobile (`54/54`).
  - **Section 87 Playground (`/design-system?section=skills`) Lighthouse (Desktop)**: **100 Accessibility**, **100 Best Practices**, **100 Agentic Browsing**, `0` console errors, `32/32` requests `200`/`304` (SEO `66` due to intentional dev `noindex`).
  - _Note_: Above measurements are laboratory dev traces (`LCP <= 2.5 s`, `CLS <= 0.1`, `INP <= 200 ms` remain field targets to verify after production deployment).

---

## Prompt 27 Interactive Technology Ecosystem Performance Measurements

- **Optimization Architecture**:
  - Zero per-frame React state updates: single GSAP ticker callback (`addTrackedTickerCallback`) updates cached node wrapper `translate3d` transforms and single-SVG `<path d>` attributes directly in DOM refs (zero `getBoundingClientRect` per frame).
  - Capped visible connections (`<= 32`, prioritizing active edges), capped one-shot beams (`<= 2`), zero expensive SVG blur filters/masks, zero WebGL/Three.js, zero `<canvas>` rasterization.
  - Offscreen `IntersectionObserver` + `visibilitychange` + navigation/modal/route-transition pause gates ensure `0` wasted ticker work when invisible.
- **Verified Live Chrome Lab Measurements (`/design-system?section=ecosystem`, `1440×900` local dev)**:
  - **LCP**: **`427 ms`** (TTFB `52 ms`, Render delay `375 ms`).
  - **CLS**: **`0.00`**.
  - **Lighthouse**: **100 Accessibility** (`0` contrast/ARIA errors), **100 Best Practices**, **100 Agentic Browsing** (SEO `66` solely due to intentional dev `noindex`); `0` console errors, `0` failed network requests.
  - _Note_: Laboratory dev measurements on local hardware; real-user field LCP/CLS/INP require production deployment.

---

## Prompt 28 — Services Performance & Bundle Verification

- **Live Chrome Performance Traces (Dev Server)**:
  - Public `/services` (Desktop `1440×900`): **LCP `394 ms`** (TTFB `59 ms`, Render delay `335 ms`), **CLS `0.00`**.
  - Section 96 Services Playground (`/design-system?section=services`, Desktop `1440×900`): **LCP `513 ms`** (TTFB `69 ms`, Render delay `444 ms`), **CLS `0.00`**.
- **Lighthouse Best Practices**: **100 / 100** across public `/services` (Desktop & Mobile) and `/design-system?section=services` (Desktop), `0` console errors, `0` failed network requests.
- **Asset & Rendering Hygiene**: Server-side `fs.statSync` media validation prevents broken image 404s; `FloatingPreview` is not mounted when no preview imagery exists or on touch/reduced-motion devices; server-only `src/data/services.ts` keeps candidate drafts and `privateNotes` completely out of production client JavaScript bundles.

---

## Prompts 29–30 — Process & FAQ Performance & Bundle Privacy

- **Zero Per-Frame React Renders**: `ProcessExperience` updates React state strictly when the active integer stage changes; progress bar uses GPU `transform: scaleY(...)`.
- **Zero Client Data Leakage**: All `pending-approval` process stages, engineering/collaboration principles, collaboration opportunities, engagement models, and candidate FAQs remain strictly inside `import "server-only"` modules (`src/data/process.ts`, `src/data/faq.ts`, `src/data/collaboration.ts`).
- **Verification Note**: Production `next build` and client-chunk zero-leakage scan verified (`0` leaks across all client chunks); live Chrome Lighthouse/Trace metrics for Prompts 29–30 playgrounds pending remote debugging `"Allow"` approval.
