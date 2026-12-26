# Smooth Scrolling & Scroll-Driven Interaction Architecture

> Status: **Implemented & Verified (Prompt 07)**.
> Primary experience reference: `https://dennissnellenberg.com/` (controlled deceleration, silky inertia, direction-responsive typography, subtle editorial parallax, and natural dark footer emergence).
> **Governance Rule**: All future pages and interactive modules (Prompts 08–50) MUST reuse this single global scroll engine, scroll store, anchor utilities, and scroll-driven primitives. Never instantiate page-level Lenis instances or independent `requestAnimationFrame` scroll loops.

---

## 1. Final Lenis Configuration (`lenis@1.3.30`)

Configured centrally in `MOTION_TOKENS.lenis` (`src/lib/animations/config.ts`) and instantiated strictly **once** in `SmoothScrollProvider` (`src/components/animations/SmoothScrollProvider.tsx`):

```ts
new Lenis({
  autoRaf: false, // Driven exclusively by GSAP ticker (one unified RAF loop)
  lerp: 0.095, // Pure interpolation mode (duration intentionally omitted)
  smoothWheel: true, // Responsive wheel & trackpad inertia
  syncTouch: false, // Native iOS/Android touch scrolling, swipes & pinch-to-zoom
  wheelMultiplier: 1,
  touchMultiplier: 1,
  anchors: false, // Delegated to our header-offset & focus-aware scrollToAnchor()
  allowNestedScroll: true, // Nested scrollable containers scroll natively
  stopInertiaOnNavigate: true,
  respectReducedMotion: true,
  prevent: (node) =>
    Boolean(
      node.closest(
        "[data-lenis-prevent], [data-lenis-prevent-wheel], [data-lenis-prevent-touch], textarea, select, [contenteditable='true']"
      )
    ),
});
```

### GSAP & ScrollTrigger Synchronization

- `gsap.ticker` drives `lenis.raf(time * 1000)` through `addTrackedTickerCallback()`, with `gsap.ticker.lagSmoothing(0)`.
- Every Lenis `scroll` tick invokes `ScrollTrigger.update()` synchronously so scrubbed parallax, section transitions, and footer curves stay locked to the exact interpolated scroll frame.
- `SmoothScrollProvider` persists across App Router navigations — Lenis is **never recreated on route change** (`Active Lenis: 1`, or `0` under `prefers-reduced-motion: reduce`).

---

## 2. Zero-Render External Scroll State Architecture (`src/lib/animations/scroll.ts`)

High-frequency scroll metrics live in an external module store rather than React Context so scrolling triggers **zero per-frame React re-renders**.

### Exposed `ScrollSnapshot` Fields

| Field                | Type                                  | Description                                                                     |
| -------------------- | ------------------------------------- | ------------------------------------------------------------------------------- |
| `scrollY`            | `number`                              | Current rendered vertical scroll position (`px`)                                |
| `targetScroll`       | `number`                              | Target scroll position Lenis is interpolating toward                            |
| `limit`              | `number`                              | Maximum scrollable vertical offset (`scrollHeight - innerHeight`)               |
| `progress`           | `number`                              | Normalized document scroll progress in `[0, 1]`                                 |
| `velocity`           | `number`                              | Raw instantaneous scroll velocity                                               |
| `smoothedVelocity`   | `number`                              | Exponentially damped velocity (`smoothing: 0.18`, zeroed on idle/reduced)       |
| `normalizedVelocity` | `number`                              | Clamped decorative velocity in `[-1, 1]` (`velocityClampPx: 45`)                |
| `direction`          | `"up" \| "down" \| "idle"`            | Hysteresis-stabilized direction (`directionThresholdPx: 4`, `idleResetMs: 180`) |
| `isScrolling`        | `boolean`                             | True while scrolling is active                                                  |
| `isSmooth`           | `boolean`                             | True when global Lenis instance is active                                       |
| `isLocked`           | `boolean`                             | True when >= 1 scroll-lock token is held                                        |
| `motionProfile`      | `"full" \| "simplified" \| "reduced"` | Current device motion profile                                                   |

### Targeted Consumer Hooks (`src/hooks/`)

```tsx
// 1. Imperative DOM/GSAP updates with ZERO React re-renders per frame
useScrollSubscription((snap) => {
  barRef.current!.style.transform = `scaleX(${snap.progress})`;
});

// 2. Re-render ONLY when a discrete scalar changes
const isScrolling = useScrollSelector((s) => s.isScrolling);

// 3. Hysteresis-stabilized direction ("up" | "down" | "idle")
const direction = useScrollDirection({ threshold: 4, idleDelayMs: 260 });

// 4. Ref-first smoothed & clamped [-1, 1] velocity
const { velocityRef, normalizedVelocityRef } = useScrollVelocity();
```

---

## 3. Intelligent App Router Scroll Restoration Strategy

Designed for zero conflict between native browser history, Next.js App Router, Lenis, and ScrollTrigger:

- **Bounded Route Ledger**: A module-level `Map<string, number>` (capped at 60 entries, keyed by `pathname + search`) continuously records `scrollY` ONLY while `window.location.pathname + search === activeRouteKeyRef` and `!isRestoringRef` — preventing Next.js's automatic pre-render jump-to-top from clobbering the outgoing route's saved offset.
- **Forward Internal Navigation**: Calls `lenis.reset()`, prunes disconnected triggers, resets cleanly to `0` (or smoothly resolves `#hash`), and refreshes ScrollTrigger.
- **Browser Back & Forward (`popstate`)**: Sets `isPopStateRef` + `isRestoringRef` synchronously on `popstate`, reads the saved offset before RAF, waits two animation frames so the restored route's full document height commits, resizes Lenis (`lenis.resize()`), and jumps accurately to the saved `Y` offset before releasing `isRestoringRef`.
- **Page Refresh**: Preserves native browser restoration and initializes Lenis at `window.scrollY` without jumping.
- **Direct URL `#fragment`**: Honors fragments both on repeat visits and after Prompt 06 preloader dismissal via `scrollToAnchor()`.

---

## 4. Programmatic Scroll & Accessible Anchor Navigation

All utilities live in `src/lib/animations/scroll.ts` and are also exposed through `useSmoothScroll()`:

- `scrollToTop(options?)` / `scrollToBottom(options?)` / `scrollToPosition(y, options?)` / `scrollToElement(target, options?)`
- `scrollToAnchor(hashOrId, options?)`: Calculates responsive header offset (`getResponsiveHeaderOffset()`), retries up to 3 animation frames if a section renders dynamically, updates `window.location.hash` safely without duplicate history entries, moves accessible keyboard focus (`tabindex="-1"` temporary focus with `{ preventScroll: true }`), and jumps immediately under `prefers-reduced-motion`.
- `getScrollPosition()` / `getScrollProgress()` / `pauseSmoothScroll()` / `resumeSmoothScroll()` / `cancelActiveProgrammaticScroll()`.
- **User-Input Yield**: `lock` defaults to `false`, and `wheel`/`touchstart` listeners immediately cancel in-flight programmatic animations (`onInterrupt()`), so programmatic motion never fights user scrolling.
- **Delegated Same-Page `<a href="#...">` Handler**: Intercepts only unmodified left-clicks targeting same-page `#id` destinations; never intercepts external links, `_blank`, `download`, or modifier clicks.

---

## 5. Persistent & Transient Token-Based Scroll Locking

```tsx
// Transient overlay lock (auto-released on route change & unmount)
const drawerLock = useScrollLock("navigation-drawer");

// Persistent root orchestrator lock (survives App Router pathname changes until explicitly released)
lockScroll("preloader", { persistAcrossRouteChange: true });
lockScroll("page-transition", { persistAcrossRouteChange: true });
```

- Multiple simultaneous tokens are reference-counted (`Map<string, { persistAcrossRouteChange }>`); releasing Lock A keeps scrolling locked until Lock B is released.
- Compensates `document.body.style.paddingRight` by scrollbar width while `document.documentElement.style.overflow = "hidden"` is applied, preventing horizontal layout shift.
- `SmoothScrollProvider` calls `releaseTransientScrollLocks()` on route changes rather than wiping persistent preloader/transition locks.

---

## 6. Standardized Scroll Reveal & Parallax Presets

### 8 Standardized Scroll Reveal Presets (`SCROLL_REVEAL_PRESETS` in `src/lib/animations/presets.ts`)

| Preset ID             | Start     | Desktop Travel / Duration         | Easing         | Stagger  | Mobile (`simplified`) | Reduced Motion     |
| --------------------- | --------- | --------------------------------- | -------------- | -------- | --------------------- | ------------------ |
| `subtle-text`         | `top 88%` | `y: 22px` · `0.65s`               | `power3.out`   | `0.05s`  | `y: 12px` · `0.45s`   | Instant visible    |
| `editorial-heading`   | `top 85%` | `y: 42px` · `0.85s`               | `expo.out`     | `0.075s` | `y: 20px` · `0.55s`   | Instant visible    |
| `masked-image`        | `top 86%` | `inset(100%)` + `1.06×` · `0.90s` | `power4.out`   | `0s`     | `1.02×` · `0.60s`     | Instant unmasked   |
| `staggered-list`      | `top 86%` | `y: 28px` · `0.68s`               | `power3.out`   | `0.065s` | `y: 14px` · `0.45s`   | All rows visible   |
| `alternating-content` | `top 84%` | `y: 36px` · `0.78s`               | `power3.out`   | `0.09s`  | `y: 18px` · `0.50s`   | Instant visible    |
| `metadata`            | `top 90%` | `y: 16px` · `0.55s`               | `power2.out`   | `0.045s` | `y: 10px` · `0.38s`   | Instant visible    |
| `footer-entrance`     | `top 92%` | `y: 48px` · `0.85s`               | `power3.out`   | `0.08s`  | `y: 20px` · `0.50s`   | Grounded static    |
| `section-divider`     | `top 90%` | `scaleX: 0 -> 1` · `0.80s`        | `power3.inOut` | `0s`     | `0.50s`               | Instant `scaleX:1` |

```tsx
<Reveal preset="editorial-heading"><h2>Selected Systems</h2></Reveal>
<Reveal preset="section-divider"><div className="h-px bg-[var(--color-border)]" /></Reveal>
<StaggerReveal preset="staggered-list">...</StaggerReveal>
```

### Parallax, Marquee, Sticky, Section Transitions & Footer Reveal

- **`Parallax`**: `intensity="subtle" (6%) | "standard" (10%) | "cinematic" (15%)`, `direction="vertical" | "horizontal"`, `layer="background" | "foreground"` (opposing depth signs), automatic `1.15×` bleed scale factor, disabled by default on touch & reduced motion.
- **`Marquee`**: Smoothly lerped direction reversals (`dirLerp = dt * 6.5`) + damped `normalizedVelocity` boost on GSAP's unified ticker; offscreen ScrollTrigger pause; WCAG Pause/Resume control; static centered wrap under reduced motion.
- **`StickyEditorialSection`**: Native CSS `position: sticky` on desktop (`>= 1024px`) with clean vertical stacking below `1024px` — zero ScrollTrigger pin spacers.
- **`SectionTransition`**: Flips `[data-surface]` directly on the DOM node via ScrollTrigger (zero React re-renders) so locked palette surfaces (`light`, `off-white`, `neutral`, `dark`, `deep-dark`) transition atomically with intact WCAG AA contrast.
- **`FooterReveal`**: Normal-flow dark `#1C1D20` emergence with scrubbed desktop lift and optional convex SVG top lip (`showTopCurve`), keeping all footer links reachable by keyboard at all times.

---

## 7. Prompt 08 Route Transition Lifecycle Hooks

`src/lib/animations/scroll.ts` exposes explicit lifecycle methods ready for Prompt 08's global curved page transitions:

1. `beginRouteTransitionScroll(currentRouteKey)` — Captures current `scrollY`, stops Lenis momentum (`lenis.reset()`), and acquires persistent `"page-transition"` lock.
2. `resolveDestinationScroll(destinationRouteKey, { isPopState, savedY, hash })` — Resolves Back/Forward vs `#hash` vs top (`0`), resizes Lenis, prunes disconnected ScrollTriggers, and schedules `refreshScrollTrigger()`.
3. `completeRouteTransitionScroll()` — Releases `"page-transition"` lock, resizes Lenis, and refreshes ScrollTrigger once the destination reveal finishes.

---

## 8. Mobile, Reduced Motion, Profiling & Known Limitations

- **Mobile Strategy**: Capability-driven (`useDeviceCapabilities`), never width-only; native touch scroll (`syncTouch: false`), parallax disabled by default on coarse pointers, `StickyEditorialSection` collapses cleanly below `1024px`, nested scrollers (`[data-lenis-prevent]`, `<textarea>`, `<select>`) scroll independently.
- **Reduced Motion**: Live OS toggle without reload destroys Lenis (`Active Lenis: 0`), zeroes decorative velocity, freezes marquees into static wraps, bypasses reveals/parallax/curved lips, and switches anchors to instant jumps.
- **Measured Browser Verification Results**:
  - Verified across 10 viewport configurations (`320×568`, `375×812`, `390×844` mobile+touch, `430×932`, `768×1024`, `844×390` landscape, `1024×768`, `1440×900`, `1920×1080`, `2560×1440`) with zero horizontal overflow, zero hydration errors, and zero console errors.
  - Verified pixel-accurate Browser Back/Forward restoration (`/work` <-> `/work/oops-we-did-it`), overlapping dual-token locks, nested `[data-lenis-prevent]` + `<textarea>` coexistence, preloader + `#ds-scroll-engine` fragment handoff, and live reduced-motion toggling.
  - **Chrome Performance Trace**: Live scrolling across Sections 22–25 measured **INP `23ms`** (`Processing: 0.8ms`) and **CLS `0.00`**; homepage reload measured **LCP `573ms`** and **CLS `0.00`**; Lighthouse scored **100/100 Accessibility, Best Practices, SEO, Agentic Browsing** (Desktop & Mobile).
- **Known Limitations**:
  - Programmatic synthetic `WheelEvent` dispatch was not available in the automated Chrome DevTools MCP toolset; wheel/trackpad tuning was verified through Lenis API telemetry (`lerp: 0.095`), keyboard scrolling, programmatic smooth scrolls, and performance trace profiling.
  - Per-route Back/Forward restoration uses an in-memory bounded `Map` (`60` entries) for SPA history; hard document refreshes delegate cleanly to native browser restoration.
