# Performance Engineering & Optimization Guide (Phase 9.2)

This document records the measured performance architecture, baseline vs. post-optimization benchmarks, route-specific budgets, and ongoing monitoring procedures for **Sumit Thakur's Portfolio** (`Next.js 16.5.1` App Router + Turbopack, `React 19.3.1`, `Tailwind CSS 4.3.5`, `GSAP 3.15.1`, `Lenis 1.3.30`, `Three.js 0.187.0` / `@react-three/fiber`).

Every optimization preserves the full editorial visual design, GSAP choreography, smooth scrolling, WebGL 3D signature sculpture, GLSL hover/playground shaders, Command Palette, Contact form security, Resume modes, SEO structured data, and `100 / 100 / 100 / 100` Lighthouse Accessibility, Best Practices, SEO, and Agentic Browsing scores.

---

## 1. Laboratory vs. Real-User Field Measurements

Performance metrics in this document are strictly separated by measurement source:

| Category                                 | Source                                                                                                                                                          | Purpose                                                                     | What It Measures                                                                                                                  |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Laboratory (Measured Here)**           | Local production server (`next build && next start`) profiled in isolated Chrome `159` via Chrome DevTools Performance Trace + Lighthouse (`ignoreCache: true`) | Controlled, reproducible BEFORE vs. AFTER regression analysis               | Exact LCP, FCP, CLS, TTFB, Critical Path, Render-Blocking CSS, Forced Reflow, decoded JS/CSS/Font/Image bytes, and `LCPDiscovery` |
| **Field / Real Users (Post-Deployment)** | Chrome User Experience Report (CrUX), PageSpeed Insights Field Data, Vercel Speed Insights / RUM (`web-vitals`)                                                 | Real-world 75th-percentile user experience across global networks & devices | Real-world **LCP (`<= 2.5 s`)**, **INP (`<= 200 ms`)**, **CLS (`<= 0.1`)**, **FCP (`<= 1.8 s`)**, and **TTFB (`<= 800 ms`)**      |

> **Important Note:** Localhost traces run without CDN edge latency, TLS handshakes, or real-device thermal throttling (though Mobile traces explicitly emulate `390×844 @2x`, `4× CPU` slowdown, and `Fast 4G` network). Real-user field Core Web Vitals — especially **Interaction to Next Paint (INP)** — can only be verified after deploying to production and collecting live user telemetry.

---

## 2. Measured BEFORE vs. AFTER Comparison

All BEFORE and AFTER profiles were executed against local production builds (`npm run build && npm run start -p 3002`) in fresh isolated Chrome contexts with HTTP cache disabled (`ignoreCache: true`). Byte counts below represent exact decoded asset sizes verified from HTTP response headers / Next.js ETags.

### 2.1 Desktop Cold-Load Traces (`1440×900`, `1× CPU`, No Network Throttle)

| Route                   | Metric                           |                   BEFORE |                             AFTER |                     Delta |
| ----------------------- | -------------------------------- | -----------------------: | --------------------------------: | ------------------------: |
| **`/` (Home)**          | Initial Render-Blocking CSS      |       420.2 KB (2 files) |           **142.55 KB (4 files)** |   **-277.65 KB (-66.1%)** |
| **`/` (Home)**          | Initial Executed JS              |               1,070.5 KB |                   **1,013.25 KB** |     **-57.25 KB (-5.3%)** |
| **`/` (Home)**          | Cold-Load Images                 |         48.4 KB (6 reqs) |              **8.14 KB (1 AVIF)** |    **-40.26 KB (-83.2%)** |
| **`/` (Home)**          | Forced Reflow                    |                    46 ms |                         **28 ms** |       **-18 ms (-39.1%)** |
| **`/` (Home)**          | Lab LCP / CLS                    |            154 ms / 0.00 |  **147 ms / 0.00** _(v1: 112 ms)_ |         **-7 ms (-4.5%)** |
| **`/` (Home)**          | Cold-Load WebGL / Three.js       |                     0 KB |                          **0 KB** |                 Preserved |
| **`/work/staffsphere`** | Initial Render-Blocking CSS      |       420.2 KB (2 files) |           **158.74 KB (5 files)** |   **-261.46 KB (-62.2%)** |
| **`/work/staffsphere`** | Initial Executed JS              |               1,009.3 KB |                     **927.14 KB** |     **-82.16 KB (-8.1%)** |
| **`/work/staffsphere`** | `LCPDiscovery` (`fetchPriority`) | FAILED (`Priority: Low`) | **PASSED 3/3 (`Priority: High`)** |                 **Fixed** |
| **`/work/staffsphere`** | Forced Reflow                    |                     0 ms |                 **0 ms (PASSED)** |                 Preserved |
| **`/work/staffsphere`** | Lab LCP / CLS                    |             87 ms / 0.00 |                  **90 ms / 0.00** |       +3 ms _(lab noise)_ |
| **`/contact`**          | Initial Render-Blocking CSS      |       420.2 KB (2 files) |           **129.43 KB (2 files)** |   **-290.77 KB (-69.2%)** |
| **`/contact`**          | Initial Executed JS              |               1,146.5 KB |                   **1,117.79 KB** |     **-28.71 KB (-2.5%)** |
| **`/contact`**          | Cold-Load Images                 |                   1.9 KB |                       **1.23 KB** |     **-0.67 KB (-35.3%)** |
| **`/contact`**          | Forced Reflow                    |                    41 ms |                         **54 ms** | +13 ms _(GSAP SplitText)_ |
| **`/contact`**          | Lab LCP / CLS                    |            165 ms / 0.00 |                 **123 ms / 0.00** |       **-42 ms (-25.5%)** |
| **`/playground`**       | Initial Render-Blocking CSS      |       420.2 KB (2 files) |           **124.99 KB (2 files)** |   **-295.21 KB (-70.3%)** |
| **`/playground`**       | Initial Executed JS              |               1,022.1 KB |                     **939.82 KB** |     **-82.28 KB (-8.1%)** |
| **`/playground`**       | Forced Reflow                    |                     0 ms |                 **0 ms (PASSED)** |                 Preserved |
| **`/playground`**       | Lab LCP / CLS                    |            117 ms / 0.00 |                  **94 ms / 0.00** |       **-23 ms (-19.7%)** |
| **`/playground`**       | Cold-Load WebGL / Three.js       |                     0 KB |                          **0 KB** |                 Preserved |

### 2.2 Mobile Constrained Cold-Load Trace on `/` (`390×844 @2x`, `4× CPU`, `Fast 4G`)

| Metric                               |                         BEFORE |                     AFTER (Final) |                                                      Delta |
| ------------------------------------ | -----------------------------: | --------------------------------: | ---------------------------------------------------------: |
| **Initial Render-Blocking CSS**      |             420.2 KB (2 files) |           **142.55 KB (4 files)** |                                    **-277.65 KB (-66.1%)** |
| **Initial Executed JS**              |                     1,070.5 KB |                   **1,013.25 KB** |                                      **-57.25 KB (-5.3%)** |
| **Prefetched JS on Cold Load**       |                           0 KB |                          **0 KB** |                                                  Preserved |
| **Cold-Load Images**                 |                        13.6 KB |             **10.78 KB (1 AVIF)** |                                      **-2.82 KB (-20.7%)** |
| **`LCPDiscovery` (`hero-portrait`)** |   **FAILED** (`Priority: Low`) | **PASSED 3/3** (`Priority: High`) |                                                  **Fixed** |
| **Slowest Render-Blocking CSS File** |            326 ms (`419.3 KB`) |           **236 ms (`113.3 KB`)** |                                        **-90 ms (-27.6%)** |
| **Critical Path Latency**            |                         537 ms |                        **448 ms** |                                        **-89 ms (-16.6%)** |
| **Total Forced Reflow**              | 638 ms _(531 ms single spike)_ |        **341 ms** _(268 ms peak)_ |                                       **-297 ms (-46.6%)** |
| **Lab LCP** _(4× CPU / Fast 4G)_     |                         713 ms |         **701–777 ms** _(2 runs)_ | Within lab variance _(3.2× faster than 2,500 ms CWV Good)_ |
| **CLS**                              |                           0.00 |                          **0.00** |                                          Zero layout shift |
| **Console Errors / Warnings**        |                          0 / 0 |                         **0 / 0** |                                                      Clean |

### 2.3 Lighthouse Audits (BEFORE & AFTER Identical `100 / 100 / 100 / 100`)

All **9 production Lighthouse audits** (Desktop: `/`, `/work`, `/work/staffsphere`, `/about`, `/contact`, `/resume`, `/playground`; Mobile: `/`, `/work/staffsphere`) achieved:

- **Accessibility:** `100`
- **Best Practices:** `100`
- **SEO:** `100`
- **Agentic Browsing:** `100`
- **Failed Audits:** `0` across all 9 routes
- **Console Errors:** `0` across all 9 routes

_(Chrome DevTools MCP `lighthouse_audit` runs Accessibility, Best Practices, SEO, and Agentic Browsing; Core Web Vitals and trace metrics are measured directly via `performance_start_trace` + `performance_analyze_insight`.)_

---

## 3. Summary of Optimizations Implemented

### 3.1 JavaScript Bundle & Dependency Reduction

1. **Removed Unused Heavy Dependencies**: Uninstalled `motion` (100% unused `<motion.*>` tags; replaced `<MotionConfig>` in `src/components/animations/MotionProvider.tsx` with a zero-dependency wrapper preserving the exported API) and `@hookform/resolvers` (0 imports anywhere in `src/`). Removed 9 packages cleanly.
2. **Icon Tree-Shaking (`next.config.ts`)**: Configured `experimental.optimizePackageImports: ["lucide-react"]` so icon imports compile directly to minimal leaf modules.
3. **Lazy Command Palette Split**: Split `src/components/interactions/CommandPalette.tsx` into a tiny keyboard/event launcher plus dynamically imported `src/components/interactions/CommandPaletteDialog.tsx` (`ssr: false`). Neither `PROJECT_REGISTRY` nor `resumeConfig` nor dialog DOM ships in the initial layout chunk — verified dynamically loading `2ve78ic7082ay.js` strictly when `Cmd/Ctrl+K` or `Quick jump` is activated.
4. **Isolated `gsap/Flip`**: Created `src/lib/animations/flip.ts` (`ensureFlipRegistered()` + `Flip`) and removed `Flip` + `projectFiltering`/`projectLayout` re-exports from `src/lib/animations/gsap.ts` and `src/lib/animations/index.ts`. Only `/work`, `/skills`, and `/about` credentials load `gsap/Flip`.
5. **Server-Side Asset Resolution for Hero Portrait**: Updated `src/components/home/HeroPortrait.tsx` and `src/components/home/HomeHero.tsx` to accept server-resolved `portraitAsset` props from `src/app/page.tsx`, eliminating client-side `@/lib/assets/registry` (`DEMO_ASSETS`) bundling on `/`.
6. **Conditional Homepage Preview Loading**: Updated `src/app/page.tsx` to import `HomeHero`, `HomeIntroduction`, and `SelectedWork` directly instead of the barrel `@/components/home` and to dynamically import `HomeSkillsPreview` / `HomeServicesPreview` strictly when owner-approved featured records exist.

### 3.2 Route-Split CSS Architecture (-62% to -70% Per Route)

- **Before**: `src/app/globals.css` imported all 42 stylesheets globally (`515.5 KB` source -> `419.3 KB` compiled single CSS chunk loaded on every route).
- **After**: `src/app/globals.css` retains only the 12 truly global stylesheets (`tokens`, `typography`, `layout` including `.about-container`, `animations`, `preloader`, `interactions`, `navigation`, `globe`, `footer`, `image-effects`, `scroll-choreography`, `microinteractions` -> **`113.3 KB` compiled shared chunk**).
- Each App Router page (`page.tsx` and `work/[slug]/not-found.tsx`) imports only its own route stylesheets.
- Extracted the ~2.3 KB homepage skills/services preview styles into `src/styles/home-previews.css` so `/` never pulls `skills.css` (`25.1 KB`), `services.css` (`19.1 KB`), or `about.css` (`11.4 KB`).
- Retained all 30 route stylesheets in dev-only `src/app/design-system/page.tsx` so internal specimens remain unaffected.

### 3.3 LCP, Image & Media Optimizations

- **Explicit `fetchPriority="high"`**: Applied `fetchPriority="high"` to `HeroPortrait.tsx` (`priority` LCP portrait on Mobile `/`) and propagated `fetchPriority={priority ? "high" : undefined}` in `ProjectMediaImage.tsx`, `EffectFallback.tsx`, and `ParallaxMedia.tsx`. Fixed both `LCPDiscovery` failures (`Priority: Low -> High`, `PASSED 3/3`).
- **Lazy Floating Hover Preview Portal**: Updated `src/components/projects/ProjectPreviewProvider.tsx` (`shouldMountPortal = canRenderPortal && hasRequestedShader`) so the floating preview portal mounts strictly on first desktop hover rather than on cold load. Eliminated 4 eager below-the-fold project thumbnails (`-40.3 KB`, `-83.2%` cold-load image bytes on Desktop `/`).
- **Modern Formats & Static Caps**: All 35 static assets under `public/images/` are compressed WebP (`<= 139 KB` per file, `2.1 MB` total) served dynamically as AVIF (`8.1 KB` desktop hero portrait, `12.5 KB` case study cover) via `next/image` with explicit responsive `sizes` and `quality={85}`.

### 3.4 Font Loading & Subsetting

- Single variable font family (`DM_Sans` with optical size axis via `next/font/google`, `display: "swap"`).
- Primary Latin WOFF2 subset: **`62.56 KB`** across all routes.
- Extended `latin-ext` WOFF2 subset (**`31.31 KB`**) loads **automatically on `/contact` only** because the INR currency symbol (`₹`) in provisional project budget options matches Google Fonts' `unicode-range`. All other routes transfer `0 KB` of `latin-ext`.

### 3.5 Scroll, GSAP & Reflow Optimizations

- **Removed Image `onLoad` Reflow Triggers**: Removed `onLoad={() => refreshScrollTrigger()}` from `ProjectMediaImage.tsx` because every media container has an explicit CSS `aspect-ratio` frame (`0.00 CLS`).
- **Deferred Post-Font ScrollTrigger Refresh**: Updated `src/lib/animations/lifecycle.ts` to schedule post-font `refreshScrollTrigger()` via `requestIdleCallback(..., { timeout: 600 })` (with `setTimeout(..., 180)` fallback and clean teardown), preventing synchronous layout thrashing during hydration and LCP paint.
- **Mobile Motion Short-Circuits**: Skipped unnecessary `gsap.matchMedia()` + `ScrollTrigger` + `ResizeObserver` allocations on mobile (`motionProfile === "simplified"`) in `useHeroAnimation.ts` and `HorizontalShowcase.tsx`.
- **Result**: Reduced Mobile `/` forced reflow from **`638 ms -> 341 ms` (`-46.6%`)** and Desktop `/` forced reflow from **`46 ms -> 28 ms` (`-39.1%`)**.

### 3.6 Prefetch Restraint & WebGL Governance

- Added `prefetch={false}` to secondary navigation surfaces (`NavigationPanel.tsx` closed drawer links, `FooterNavigation.tsx`, `FooterContactLinks.tsx`, `FeaturedProjectList.tsx`, and `HorizontalShowcase.tsx`) while keeping primary `DesktopHeader` links (`Work`, `About`, `Contact`) fast.
- **Zero Cold-Load WebGL**: Verified `0 KB` of Three.js / `@react-three/fiber` / GLSL shaders load on initial paint across every route.
  - Homepage 3D `ST` Sculpture mounts strictly when scrolled near the viewport.
  - Hover preview WebGL distortion mounts strictly on first desktop hover.
  - Playground 3D Material Studio & Liquid Shader Lab mount strictly on explicit user launch.
  - All WebGL scenes cap DPR, pause when hidden/offscreen, and dispose geometries, materials, and render targets on unmount.

---

## 4. Route-Specific Performance Budgets & Automated Guardrails

Canonical route budgets live in [`src/config/performance.ts`](src/config/performance.ts) and are enforced alongside structural performance checks in [`tests/performance.test.ts`](tests/performance.test.ts) (`npm run test:projects`):

| Route          | Max Initial JS (Decoded) | Max Initial CSS (Decoded) | Max Font | Max Cold Images | Max Lab LCP (Desktop / Mobile) | Max CLS | Cold-Load WebGL |
| -------------- | -----------------------: | ------------------------: | -------: | --------------: | -----------------------------: | ------: | --------------- |
| `/` (Home)     |                 1,050 KB |                    180 KB |    80 KB |           40 KB |              350 ms / 1,000 ms |    0.01 | Forbidden       |
| `/work`        |                 1,120 KB |                    175 KB |    80 KB |           95 KB |              350 ms / 1,100 ms |    0.01 | Forbidden       |
| `/work/[slug]` |                 1,060 KB |                    205 KB |    80 KB |           60 KB |              350 ms / 1,100 ms |    0.01 | Forbidden       |
| `/about`       |                 1,120 KB |                    280 KB |    80 KB |           75 KB |              350 ms / 1,100 ms |    0.01 | Forbidden       |
| `/contact`     |                 1,150 KB |                    155 KB |   110 KB |           30 KB |              350 ms / 1,000 ms |    0.01 | Forbidden       |
| `/resume`      |                 1,050 KB |                    170 KB |    80 KB |           30 KB |              350 ms / 1,000 ms |    0.01 | Forbidden       |
| `/playground`  |                 1,060 KB |                    155 KB |    80 KB |           40 KB |              350 ms / 1,100 ms |    0.01 | Forbidden       |

**Automated Checks Enforced on Every Run of `npm run test:projects`:**

1. Every primary route has an explicit budget with `allowWebGLOnColdLoad: false` and `maxCls <= 0.1`.
2. Removed unused dependencies (`motion`, `@hookform/resolvers`) cannot be accidentally reintroduced.
3. `next.config.ts` retains `image/avif`, `image/webp`, and `optimizePackageImports: ["lucide-react"]`.
4. `CommandPalette.tsx` remains a thin dynamic-import launcher with zero static `PROJECT_REGISTRY` or `resumeConfig` imports.
5. `gsap/Flip` stays completely isolated out of `src/lib/animations/gsap.ts` and `src/lib/animations/index.ts`.
6. `HeroPortrait.tsx` never imports client `DEMO_ASSETS` and sets `fetchPriority="high"`, and `ProjectMediaImage` / `EffectFallback` / `ParallaxMedia` propagate `fetchPriority="high"` when `priority` is true.
7. `src/app/globals.css` contains zero forbidden route-specific stylesheet imports.
8. `ProjectPreviewProvider.tsx` keeps the floating portal lazily mounted until first hover.
9. Every image under `public/images/` uses modern compressed formats (`.webp`, `.avif`, `.svg`) and stays `<= 160 KB`.

---

## 5. Honest Remaining Opportunities & Production Monitoring Checklist

### Remaining Optimization Opportunities (Deferred Intentionally to Preserve Experience)

1. **Shared Core Client Chunk (`~874–1,013 KB` decoded, ~260–310 KB compressed over wire)**: Driven primarily by Next.js App Router runtime + React 19 + GSAP core + ScrollTrigger + SplitText + Lenis needed for site-wide smooth scroll, preloader, curved route transitions, and magnetic navigation. Further cuts would require removing global smooth scrolling or route transitions, which are core signature portfolio features.
2. **Remaining GSAP `SplitText` Initial Reflow (`28 ms` Desktop `/`, `341 ms` Mobile 4× CPU `/`, `54 ms` Desktop `/contact`)**: Caused by GSAP measuring line wraps on below-the-fold `HomeIntroduction` and `/contact` headline reveals. Can be reduced further in a future phase by deferring below-the-fold `SplitText.create()` initialization via `IntersectionObserver` (`rootMargin: "300px"`) so off-screen headings split only as the user approaches them.
3. **Desktop Header `<Link>` Prefetch CSS Hints**: Next.js desktop prefetching of visible top-bar links (`Work`, `About`, `Contact`) preloads target route CSS chunks cleanly for instant click transitions (producing benign browser preload-unused hints on long idle dwells, zero console errors, 100/100 Best Practices).

### Ongoing Production Verification Procedure

1. Run `npm run format:check && npm run typecheck && npm run lint && npm run test:projects && npm run build` before every deployment.
2. After deploying to production (Vercel / custom host with HTTP/2 or HTTP/3 + Brotli compression):
   - Test `/`, `/work`, `/work/staffsphere`, `/about`, `/contact`, `/resume`, and `/playground` in **PageSpeed Insights** (both Mobile and Desktop).
   - Enable **Vercel Speed Insights** (or `web-vitals` RUM endpoint) to monitor 75th-percentile real-user **LCP**, **INP**, **CLS**, and **TTFB** once CrUX/field traffic accumulates.
   - Re-verify `public/images/` sizes whenever replacing demo photography with final portrait or project assets (`<= 160 KB` WebP/AVIF target per asset).
