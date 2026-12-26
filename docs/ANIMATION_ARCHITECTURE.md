# Global Animation Architecture

> Status: **Implemented & Verified (Prompts 05–07 & 09; Prompt 08 queued)**.
> **Governance Rule**: All future pages and interactive modules (Prompts 08, 10–50) must use this unified GSAP + Lenis architecture. Never instantiate separate smooth-scroll engines, raw `requestAnimationFrame` loops, or independent GSAP plugin registrations inside individual routes.

---

## 1. Engine Hierarchy & Installed Versions

| Layer                          | Package / Tech                        | Version  | Role                                                                                                       |
| ------------------------------ | ------------------------------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| Primary Animation Engine       | `gsap` (`ScrollTrigger`, `SplitText`) | `3.15.1` | Timelines, scroll-triggered reveals, scrubbed parallax, native text splitting/masking, horizontal marquees |
| React Lifecycle Integration    | `@gsap/react` (`useGSAP`)             | `2.1.2`  | React 19 & Strict Mode safe context scoping and deterministic cleanup                                      |
| Smooth Scrolling               | `lenis`                               | `1.3.30` | Single global interpolation-based wheel/trackpad inertia driven by GSAP's ticker                           |
| Selective UI Presence          | `motion` (`motion/react`)             | `15.0.2` | Wrapped globally in `<MotionConfig reducedMotion="user">` for selective layout/presence UI                 |
| Lightweight Micro-Interactions | CSS Transitions & Transforms          | —        | Hover underlines, focus rings, button fill sweeps, active indicators                                       |

---

## 2. Core Runtime Modules (`src/lib/animations/`)

1. **`gsap.ts`**:
   - Idempotent client-only `ensureGsapRegistered()` registering `ScrollTrigger`, `SplitText`, and `useGSAP` once per runtime with `ScrollTrigger.config({ ignoreMobileResize: true })`.
   - `refreshScrollTrigger()` coalesces rapid refresh requests onto a single `requestAnimationFrame`.
   - `addTrackedTickerCallback()` registers ticker listeners with live reference tracking for lifecycle auditing.
2. **`config.ts` & `easings.ts` & `presets.ts`**:
   - Centralized `MOTION_TOKENS` (`durations`, `easings`, `cssEasings`, `staggers`, `scrollTrigger`, `parallax`, `marquee`, `magnetic`, `cursor`, `layers`, `lenis`, `mediaQueries`).
   - Disciplined editorial easing presets (`power2.out`, `power3.out`, `power4.out`, `expo.out`, `power3.inOut`, `power4.inOut`) without exaggerated content bounces.
3. **`scroll.ts` (Refined in Prompt 07)**:
   - Singleton global Lenis registry (`registerGlobalLenis`, `getGlobalLenis`, `getActiveLenisCount`).
   - Zero-render external scroll snapshot store (`scrollY`, `targetScroll`, `limit`, `progress`, `velocity`, `smoothedVelocity`, `normalizedVelocity`, `direction`, `isScrolling`, `isSmooth`, `isLocked`, `motionProfile`) with `subscribeScrollSnapshot()` and scalar `subscribeScrollSelector()`.
   - **Persistent & transient token-based scroll locking**: `lockScroll(token, { persistAcrossRouteChange })`, `unlockScroll(token)`, `releaseTransientScrollLocks()`, `clearAllScrollLocks()`. Preserves scrollbar gutter compensation (`paddingRight`) and protects persistent preloader/transition locks across route changes.
   - Full programmatic suite: `scrollToTop()`, `scrollToBottom()`, `scrollToElement()`, `scrollToPosition()`, `scrollToAnchor()`, `getScrollPosition()`, `getScrollProgress()`, `pauseSmoothScroll()`, `resumeSmoothScroll()`, `cancelActiveProgrammaticScroll()`.
   - App Router Back/Forward scroll restoration ledger & Prompt 08 route transition lifecycle hooks (`beginRouteTransitionScroll()`, `resolveDestinationScroll()`, `completeRouteTransitionScroll()`). See [SCROLL_ARCHITECTURE.md](./SCROLL_ARCHITECTURE.md).
4. **`lifecycle.ts`**:
   - `waitForFontsReady()` (`document.fonts.ready`), width-only debounced resize `ScrollTrigger.refresh()`, and `pruneDisconnectedScrollTriggers()` for App Router route safety.
5. **`text.ts`**:
   - `createSplitTextReveal()` powered by GSAP 3.15 `SplitText.create({ type, mask, autoSplit: true, aria: "none" })`.
   - Uses `aria: "none"` (preventing WAI-ARIA `aria-prohibited-attr` violations on `<div>`/`<p>` while preserving single-node text reading) and pure masked `yPercent: 112 -> 0` motion (preventing translucent `opacity: 0.01` contrast issues).
   - Preserves completed reveal state across responsive `autoSplit` resizes and cleans up `ScrollTrigger` + `SplitText.kill()` + `SplitText.revert()` deterministically on unmount.
6. **`preloader.ts` (Prompt 06)**:
   - External preloader runtime snapshot store (`subscribePreloaderRuntimeSnapshot`, `registerPreloaderCompleteCallback`) bridging `PreloaderProvider` and `AnimationProvider` without circular dependencies or per-frame re-renders.
   - Safe `sessionStorage` helpers (`sumit-portfolio:preloader:v1` with in-memory fallback when storage is blocked) and normalized single-path SVG Bezier geometry (`buildCurvedOverlayPath()`).

---

## 3. Provider Stack & Lenis Synchronization

Mounted once inside `src/components/providers/AppProviders.tsx` (keeping `src/app/layout.tsx` a pure React Server Component):

```text
AnimationProvider (capabilities, motionProfile, global lifecycle, lock status, preloader readiness)
 └── MotionProvider (<MotionConfig reducedMotion="user">)
      └── SmoothScrollProvider (single Lenis synced to gsap.ticker + native fallback)
           └── PreloaderProvider (first-visit multilingual preloader + "preloader" lock + handoff)
                └── TransitionProvider (route transition coordination boundary for Prompt 08)
                     └── CursorProvider (Prompt 09 contextual cursor & pointer interaction coordination)
```

### Lenis Configuration (`lenis@1.3.30`)

- Pure interpolation mode: `lerp: 0.095` (deliberately omitting `duration` on constructor to avoid incompatible Lenis option pairing).
- `autoRaf: false`: driven strictly by `gsap.ticker` via `lenis.raf(time * 1000)` + `gsap.ticker.lagSmoothing(0)`.
- `smoothWheel: true`, `syncTouch: false` (native touch inertia preserved), `wheelMultiplier: 1`, `touchMultiplier: 1`, `anchors: false` (delegated to accessible header-aware `scrollToAnchor()`), `allowNestedScroll: true`, `stopInertiaOnNavigate: true`, `respectReducedMotion: true`, plus `prevent` selector for `[data-lenis-prevent]`, `textarea`, `select`, and `[contenteditable='true']`.
- **App Router Back/Forward Preservation**: Bounded per-route scroll ledger + `popstate` guard restores exact saved positions on Back/Forward without overwriting outgoing offsets during Next.js route commits, resets forward navigations cleanly to top (or `#hash`), releases transient locks only, prunes disconnected ScrollTriggers, and refreshes ScrollTrigger.

---

## 4. Device Motion Profiles (`useDeviceCapabilities`)

| Profile          | Detection Rule                                                  | Behavior                                                                                                                                                                                                            |
| ---------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`full`**       | `(hover: hover) and (pointer: fine)` + no reduced motion        | Lenis smooth scrolling, full reveals, desktop scrubbed parallax, scroll-reactive marquee                                                                                                                            |
| **`simplified`** | `(pointer: coarse)` or `not (hover: hover)` + no reduced motion | Shorter reveal distances/durations, `chars` -> `words` split fallback, desktop parallax disabled by default, native touch scroll (`syncTouch: false`)                                                               |
| **`reduced`**    | `(prefers-reduced-motion: reduce)`                              | Lenis destroyed (`Active Lenis: 0`), passive native scroll fallback, marquees freeze & wrap cleanly, reveals & parallax bypassed for instant content visibility; responds live to OS setting changes without reload |

---

## 5. Reusable Animation Primitives & Usage Examples (`src/components/animations/`)

```tsx
import {
  FadeIn,
  ImageReveal,
  Marquee,
  Parallax,
  Reveal,
  ScrollProgress,
  SlideReveal,
  SplitTextReveal,
  StaggerReveal,
  TextReveal,
} from "@/components/animations";

// 1. Editorial masked headline reveal
<TextReveal as="h2" splitBy="lines" masked className="type-section-heading">
  Engineering digital products with editorial restraint.
</TextReveal>

// 2. Word-staggered narrative reveal
<SplitTextReveal as="p" splitBy="words" stagger={0.045} className="type-body-lg">
  Modular full-stack systems and AI automation workflows.
</SplitTextReveal>

// 3. Directional & fade entrances
<FadeIn delay={0.1}>...</FadeIn>
<SlideReveal direction="up" distance={36}>...</SlideReveal>
<Reveal variant="scale">...</Reveal>

// 4. Scoped child stagger (zero global DOM queries)
<StaggerReveal as="ul" direction="up" stagger={0.06}>
  <li>Row 01</li>
  <li>Row 02</li>
</StaggerReveal>

// 5. Masked image reveal & desktop-only parallax (keep captions outside Parallax)
<ImageReveal direction="up" initialScale={1.08}>
  <MediaFrame src={null} alt="Project preview" aspectRatio="4:3" />
</ImageReveal>

<Parallax intensity="subtle" direction="vertical" bleed>
  <MediaFrame src={null} alt="Editorial capture" aspectRatio="4:3" />
</Parallax>

// 6. Scroll-direction-aware GSAP marquee (offscreen auto-pause + WCAG Pause/Play control)
<Marquee speed={72} scrollDirectionAware pauseOnHover showControl>
  <span className="type-display-md whitespace-nowrap">Sumit Thakur —</span>
</Marquee>

// 7. Optional section or document scroll progress (never mounted globally by default)
<ScrollProgress scope="section" targetRef={sectionRef} />
```

---

## 6. Hooks Reference (`src/hooks/`)

- `useReducedMotion()`: Hydration-safe OS reduced-motion subscription.
- `useDeviceCapabilities()`: Hydration-safe pointer/hover/breakpoint + `motionProfile` detector.
- `useAnimationContext()`: Global readiness, `motionProfile`, `capabilities`, `isScrollLocked`, `preloaderState`, `isPreloaderComplete`, `refreshAnimations()`.
- `usePreloader()`: Preloader state machine (`state`, `isActive`, `isComplete`, `hasPlayedInSession`), `onPreloaderComplete()` handoff subscriber, and controlled skip/replay/reset actions.
- `useSmoothScroll()`: Access to `scrollToTop`, `scrollToBottom`, `scrollToElement`, `scrollToPosition`, `scrollToAnchor`, `getScrollPosition`, `getScrollProgress`, `pauseSmoothScroll`, `resumeSmoothScroll`, `isEnabled`.
- `useScrollSelector(selector)` & `useScrollSubscription(cb)`: Targeted discrete slice subscriptions and zero-render imperative scroll listeners.
- `useScrollLock(token?, options?)`: Token-based scroll lock (transient or `persistAcrossRouteChange`) with guaranteed unmount auto-release.
- `useScrollDirection({ threshold, idleDelayMs })`: Hysteresis-stabilized `"up" | "down" | "idle"` direction state.
- `useScrollVelocity({ smoothing, clampMax, onChange })`: Zero-render ref-first smoothed & clamped `[-1, 1]` velocity reader (`velocityRef`, `rawVelocityRef`, `normalizedVelocityRef`).
- `useInViewAnimation({ start, once, disabled })`: Scoped GSAP `ScrollTrigger` threshold visibility hook.
- `useNavigation()`, `useNavigationVisibility()`, `useActiveRoute()`, `useNavigationAppearance()`: Prompt 10 global navigation state machine, hysteresis-stabilized floating trigger visibility, nested active-route resolution, and contextual header contrast helpers.

---

## 7. Known Boundaries & Future Prompt Integration

- **Implemented in Prompt 06**: Fullscreen multilingual preloader (`PreloaderProvider`, `Preloader`, `GreetingSequence`) and isolated reusable `CurvedOverlay` SVG curtain — see [PRELOADER.md](./PRELOADER.md).
- **Implemented in Prompt 07**: Refined Lenis (`lerp: 0.095`), zero-render scroll state store, App Router Back/Forward restoration (including synchronous `popstate` transient-lock release), accessible `scrollToAnchor()`, 8 standardized reveal presets, opposing depth `Parallax`, smooth direction-reversing `Marquee`, `StickyEditorialSection`, `SectionTransition`, `FooterReveal`, and Prompt 08 route-transition scroll lifecycle hooks — see [SCROLL_ARCHITECTURE.md](./SCROLL_ARCHITECTURE.md).
- **Implemented in Prompt 09**: Global zero-render pointer store (`pointer.ts`), GSAP `quickTo` contextual `CustomCursor` (`CursorProvider`, `CursorTarget`), stationary-hit-box `Magnetic` & `MagneticButton` (`subtle`/`standard`/`strong`), GSAP `HoverFill`, `DirectionAwareHover`, `FloatingPreview` vertical reel, `PointerParallax`, `BrandSignature` masked swap, and 6 `ProjectCard` hover presets — see [INTERACTION_ARCHITECTURE.md](./INTERACTION_ARCHITECTURE.md).
- **Implemented in Prompt 10**: Persistent `GlobalNavigation` (`DesktopHeader`, `MobileHeader`, `FloatingMenuButton`, curved SVG `NavigationOverlay` via `createNavigationOpenTimeline`/`createNavigationCloseTimeline`, `NavigationProvider`, `TransitionLink`) — see [NAVIGATION_ARCHITECTURE.md](./NAVIGATION_ARCHITECTURE.md) and [PAGE_TRANSITIONS.md](./PAGE_TRANSITIONS.md).
- **Queued (Prompt 08 & Phase 2+ Content)**: Visual curved SVG route curtain inside `TransitionProvider` (Prompt 08) and page-specific hero/showcase/case-study animations (Prompts 11+).
- **Native `scrollIntoView` vs Lenis**: Programmatic scrolling inside app code should use `scrollToAnchor()` / `scrollToElement()` / `scrollToPosition()` / `scrollToTop()` / `scrollToBottom()` rather than raw `element.scrollIntoView()` so Lenis's target state stays synchronized.
