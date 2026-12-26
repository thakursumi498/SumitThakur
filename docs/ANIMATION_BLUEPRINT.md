# Global Animation Blueprint

> Status: **Locked Blueprint (Prompt 02)**.
> **Engine Hierarchy**:
>
> 1. **GSAP** (`gsap`, `ScrollTrigger`, `SplitText`, `@gsap/react`) — Primary engine for timelines, scroll-driven effects, parallax, marquee modulation, magnetic physics (`quickTo`), and SVG path morphs.
> 2. **CSS Transitions / Keyframes** — Lightweight hover underlines, focus states, border transitions, and steady low-overhead marquees.
> 3. **Motion (`motion/react`)** — Reserved selectively for declarative presence/shared-layout transitions where GSAP would add unnecessary complexity (wrapped globally in `<MotionConfig reducedMotion="user">`).
>
> **Core Invariants**: Single RAF loop (`Lenis` driven exclusively via `gsap.ticker`), mandatory `useGSAP()` / `gsap.context()` cleanup on unmount, zero hydration mismatches, zero interference with native navigation, readability, or keyboard access.
>
> **Implemented Runtime Architecture (Prompts 03–07 & 09)**: Full GSAP 3.15 + Lenis 1.3.30 (`lerp: 0.095`) + `@gsap/react` runtime, cinematic multilingual preloader & reusable `CurvedOverlay` (Prompt 06), production scroll architecture & editorial scroll primitives (Prompt 07), and full pointer interaction suite (`CursorProvider`, `CustomCursor`, `Magnetic`, `HoverFill`, `FloatingPreview`, `PointerParallax`, `BrandSignature` swap — Prompt 09). See [ANIMATION_ARCHITECTURE.md](./ANIMATION_ARCHITECTURE.md), [PRELOADER.md](./PRELOADER.md), [SCROLL_ARCHITECTURE.md](./SCROLL_ARCHITECTURE.md), [INTERACTION_ARCHITECTURE.md](./INTERACTION_ARCHITECTURE.md), [PERFORMANCE_GUIDELINES.md](./PERFORMANCE_GUIDELINES.md), and [ACCESSIBILITY.md](./ACCESSIBILITY.md).

---

## 1. Master Animation Summary Table (Required)

| Animation                             | Engine                                       | Trigger                                                                      | Duration                                                         | Easing                                | Mobile Alternative                                                                        | Accessibility                                                                                                                                                  |
| ------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **01. Initial Preloader**             | GSAP Timeline + Single-Path SVG              | First eligible visit per session (`sumit-portfolio:preloader:v1`)            | ~`2.68s` desktop (`180ms` intro + `10` greetings + `760ms` exit) | `power4.inOut` / `power3.inOut`       | All `10` greetings retained; lighter curve depth (`18` vs `30`) & `680ms` exit (~`2.61s`) | Skipped immediately under `prefers-reduced-motion`; `inert` background guard; `Tab` -> `Skip intro` + `Escape` dismissal; cycling visuals `aria-hidden="true"` |
| **02. Page Entrance**                 | GSAP (`useGSAP`)                             | Route mount / after transition curtain clears                                | `0.85s`                                                          | `power3.out` / `expo.out`             | Reduced vertical offset (`24px` vs `56px`), faster `0.6s`                                 | Instant static opacity `1` under reduced motion; SSR HTML stays visible if JS delayed                                                                          |
| **03. Page Exit**                     | GSAP + `TransitionProvider`                  | Internal link click (`TransitionLink`)                                       | `0.55s`                                                          | `power4.inOut`                        | Fast `0.4s` solid slide-up curtain                                                        | Bypassed immediately under reduced motion; native Next.js `<Link>` navigation works cleanly                                                                    |
| **04. Curved SVG Transition**         | GSAP SVG Path (`attr.d`)                     | Coupled to Preloader exit, Drawer open/close, Page exit/enter, Footer reveal | `0.65s`–`0.85s` (or scrubbed on Footer)                          | `power4.inOut` / `none` (scrub)       | Flatter curve depth (`40px` vs `120px`) to reduce repaints                                | Static straight section boundary under reduced motion; `aria-hidden="true"` decorative SVG                                                                     |
| **05. Fullscreen Navigation Overlay** | GSAP Timeline                                | Click floating menu button or mobile `"• Menu"`                              | `0.75s` open / `0.55s` close                                     | `power4.inOut` / `power3.out` (links) | `100vw` full-screen panel (vs `540px` right drawer on desktop)                            | Focus trap, `Escape` close, `aria-expanded`, `aria-controls`, Lenis `stop()` while open, reduced-motion instant fade                                           |
| **06. Magnetic Buttons**              | GSAP (`quickTo`)                             | `pointermove` / `pointerleave` on magnetic targets                           | `0.45s` follow / `0.75s` elastic release                         | `power3.out` / `elastic.out(1, 0.35)` | **Disabled** on `pointer: coarse` / touch devices; clean press feedback only              | Disabled under reduced motion; zero layout shift (GPU `transform` only); keyboard `:focus-visible` preserved                                                   |
| **07. Custom Cursor**                 | GSAP (`quickTo`)                             | Global `pointermove` + `data-cursor` hover zones                             | `0.28s` tracking / `0.25s` morph                                 | `power3.out`                          | **Completely unmounted** on touch/coarse-pointer devices                                  | Disabled under reduced motion; native cursor never hidden on inputs/textareas; purely decorative (`pointer-events: none`)                                      |
| **08. Name Marquee**                  | GSAP (`ticker` + `ScrollTrigger`)            | Continuous on mount + ScrollTrigger direction flip                           | `22s`–`28s` per loop cycle                                       | `none` (linear)                       | Slightly slower `18s`–`22s` loop, no velocity jitter                                      | Freezes cleanly into static centered/cropped lockup under reduced motion; clone spans `aria-hidden="true"`                                                     |
| **09. Image Parallax**                | GSAP `ScrollTrigger` (`scrub`)               | Scroll intersection across viewport                                          | Scrubbed (`scrub: 0.6`–`1.0`)                                    | `none` (linear scrub)                 | **Reduced (`<= 16px`) or disabled** on `< 1024px` to protect mobile FPS                   | Disabled under reduced motion; container `overflow: hidden` prevents layout shifts                                                                             |
| **10. Text Line Reveal**              | GSAP `SplitText` + `ScrollTrigger`           | Viewport enter (`top 85%`, `once: true`)                                     | `0.8s`                                                           | `power3.out`                          | Faster `0.6s`, minimal stagger (`0.06s`)                                                  | Skipped under reduced motion (immediate visibility); preserves original DOM semantics (`SplitText` revert on cleanup)                                          |
| **11. Project Hover Preview**         | GSAP (`quickTo` + timeline)                  | `pointerenter` / `pointermove` / `pointerleave` on Work rows                 | `0.35s` scale/opacity + `0.45s` follow                           | `power3.out`                          | **Replaced** with static matte thumbnail cards on `< 1024px` & touch                      | Never holds essential info exclusively on hover; row title/category/link always visible & keyboard accessible                                                  |
| **12. Project Filtering**             | GSAP (`Flip` / stagger) or Motion `layout`   | Category pill click or List/Grid toggle click                                | `0.45s`                                                          | `power3.out`                          | Instant clean crossfade (`0.25s`) on mobile single-column stack                           | Announces filtered count via `aria-live="polite"`; semantic `<button aria-pressed>` controls; instant swap under reduced motion                                |
| **13. Navigation Link Hover**         | CSS + lightweight GSAP magnetic              | Hover / focus on nav links                                                   | `0.28s`                                                          | `cubic-bezier(0.22, 1, 0.36, 1)`      | Tap feedback (`opacity`/color) without hover-stickiness                                   | Mirrors hover indicator on `:focus-visible` for keyboard navigation                                                                                            |
| **14. Contact Field Interactions**    | CSS Transitions                              | `:focus`, `:focus-within`, populated input state                             | `0.28s`–`0.35s`                                                  | `cubic-bezier(0.22, 1, 0.36, 1)`      | Identical crisp underline & label shift with `>= 48px` touch height                       | High-contrast `#455CE9` focus underline + `:focus-visible`, proper `<label htmlFor>`, `aria-invalid`, `aria-describedby`                                       |
| **15. Footer Reveal**                 | GSAP `ScrollTrigger` (`scrub`)               | Footer approaches viewport (`top bottom` -> `bottom bottom`)                 | Scrubbed (`scrub: true`)                                         | `none` (linear scrub)                 | Simplified vertical reveal without heavy curve flattening                                 | Static grounded footer under reduced motion; all links immediately reachable via keyboard tabbing                                                              |
| **16. Next Project Transition**       | GSAP Hover + `TransitionProvider`            | Hover / click on Case Study `"Next case"` footer                             | `0.45s` hover rise / `0.6s` navigate                             | `power3.out` / `power4.inOut`         | Static visible preview frame below title on touch devices                                 | Full keyboard activation (`Enter` / `Space`); instant navigation under reduced motion                                                                          |
| **17. Background Colour Transition**  | GSAP `ScrollTrigger` or CSS `[data-surface]` | Section scroll threshold crossing (`top 55%`)                                | `0.55s` (when smoothly interpolated)                             | `power2.out`                          | Crisp static `[data-surface]` section boundaries (zero scroll repaints)                   | Instant high-contrast surface boundaries under reduced motion; WCAG AA text contrast verified at every state                                                   |

---

## 2. Detailed Per-Animation Specifications (All 17 Planned Animations)

### 01. Initial Preloader _(Implemented & Verified — Prompt 06)_

- **Trigger**: First eligible load per browser tab session when `sessionStorage.getItem("sumit-portfolio:preloader:v1") !== "seen"` and `prefers-reduced-motion` is inactive (guarded pre-hydration via fail-open boot script in `src/app/layout.tsx`).
- **Initial State**: Fullscreen viewport-locked `#1C1D20` single-path SVG curtain (`viewBox="0 0 100 130"`, `yPercent: 0`, bottom Bezier depth `30` desktop / `18` mobile), centered white `• Hello` (`autoAlpha: 0`, `y: 12px`).
- **Final State**: Curtain translated to `yPercent: -102`, SVG curve flattened (`depth: 0` -> `Q 50 100 0 100`), `<Preloader />` completely unmounted from DOM, `onPreloaderComplete` handoff fired.
- **Duration / Easing / Sequence**: 10 configurable greetings (`Hello`, `नमस्ते`, `Bonjour`, `Ciao`, `Hola`, `Olá`, `こんにちは`, `Hallo`, `ਸਤ ਸ੍ਰੀ ਅਕਾਲ`, `Hello`) via `src/config/preloader.ts`: `180ms` fade-in (`power2.out`), `360ms` opening hold, `125ms`–`155ms` multilingual steps, `280ms` closing hold, `760ms` (`680ms` mobile) curved exit (`power4.inOut` lift + `power3.inOut` curve flatten). Total ~`2.68s` desktop / ~`2.61s` mobile.
- **Scroll Behavior**: Acquires `lockScroll("preloader")` (pausing Lenis) while active; releases strictly `unlockScroll("preloader")` on completion, skip, failure, route change, or unmount, followed by `#hash` anchor positioning and `refreshScrollTrigger()`.
- **Reduced Motion & Accessibility**: Immediately skips on `prefers-reduced-motion: reduce` (zero wait, zero overlay flash); marks cycling greetings `aria-hidden="true"`, applies `inert` to background content while active, exposes keyboard-focused `"Skip intro"` + `Escape` dismissal, and enforces a `4800ms` bounded fail-open ceiling. See [PRELOADER.md](./PRELOADER.md).

### 02. Page Entrance _(Homepage Hero Implemented in Prompt 11)_

- **Trigger**: Route mount (coordinated with `PreloaderProvider` `"exiting"` overlap on first visit, immediate on returning sessions / SPA navigation back to `/`, with React 19 Strict Mode cleanup safety and `1800ms` fail-safe in `useHeroAnimation.ts`).
- **Initial State**: Prepared dynamically via GSAP `prepareHeroInitialState` (never hidden via SSR CSS): portrait `y: 36, scale: 1.045, opacity: 0.01`, diagonal arrow `x: -10, y: -10, opacity: 0`, designation lines `yPercent: 105, opacity: 0` inside `overflow-hidden` masks, location hanger `x: -36, opacity: 0`, foreground marquee `y: 44, opacity: 0`.
- **Final State**: All layers settled at `0 / scale: 1 / opacity: 1` with inline transforms cleared (`settleHeroImmediately`) and hero marquee drift activated (`[data-hero-ready="true"]`).
- **Duration / Easing / Stagger**: Single coordinated GSAP timeline (`createHeroEntranceTimeline`, ~`1.2s` overlapping window): portrait `1.05s power4.out`, arrow `0.55s power3.out`, designation lines `0.85s expo.out` (`0.09s` stagger), location `0.78s power4.out`, marquee `0.95s expo.out`.
- **Scroll Behavior**: Paired with restrained `ScrollTrigger` scrubbed drift (`createHeroScrollParallax` via `gsap.matchMedia()` — desktop portrait `yPercent: 0 -> 9`, meta `y: 0 -> -34`; zero pinning or scroll snapping).
- **Desktop vs Mobile**: Mobile/simplified profile tightens timing (`0.8×`) and halves travel offsets; scroll parallax & subtle `5px` `PointerParallax` automatically disable on touch devices.
- **Reduced Motion**: Immediate `settleHeroImmediately` with zero motion delay; static centered `Sumit Thakur` display replacing continuous marquee.
- **Cleanup**: `useHeroAnimation` kills timelines, clears fail-safe timers, and reverts `gsap.matchMedia()` cleanly on unmount. See [HERO_ARCHITECTURE.md](./HERO_ARCHITECTURE.md).

### 03. Page Exit

- **Trigger**: Click on internal `TransitionLink` targeting a different `pathname`.
- **Initial State**: Transition curtain positioned below viewport (`yPercent: 100`), top SVG curve arched upward, centered route label `opacity: 0`.
- **Final State**: Curtain covers viewport (`yPercent: 0`), curve flattened, route label `opacity: 1` (`y: 0`), triggers `router.push(href)`.
- **Duration / Easing / Stagger**: `0.55s`, `power4.inOut`; label fades in `0.25s` at `0.15s` offset.
- **Scroll Behavior**: Pauses Lenis cleanly before route switch; resets to `y = 0` while curtain covers screen.
- **Desktop vs Mobile**: Mobile shortens curtain to `0.38s` with minimal arc.
- **Reduced Motion**: Completely bypassed; standard immediate Next.js App Router `<Link>` navigation.
- **Cleanup**: Failsafe timeout (`1.5s`) forces `completeTransition()` if navigation aborts; `useGSAP()` reverts tweens.

### 04. Curved SVG Transition

- **Trigger**: Synchronized to Preloader exit, Navigation Drawer slide, Page Transition curtain, and Light-to-Dark Footer boundary.
- **Initial State**: Quadratic Bezier SVG path (`M0 0 L100 0 Q50 120 0 0` or vertical equivalent on drawer left edge) bowed outward by `80px`–`120px`.
- **Final State**: Straight edge (`Q50 0 0 0`), cleanly flushed to viewport/section boundary.
- **Duration / Easing / Stagger**: `0.65s`–`0.85s` (`power4.inOut`) for discrete transitions; `scrub: true` (`ease: "none"`) for footer scroll curve.
- **Scroll Behavior**: Footer curve tracks `ScrollTrigger` progress cleanly through Lenis sync.
- **Desktop vs Mobile**: Mobile limits arc amplitude to `36px`–`48px` (or flat hairline on footer) to avoid heavy mobile SVG rasterization.
- **Reduced Motion**: Flat `0px` arc; no SVG morph animation.
- **Cleanup**: `ScrollTrigger` instance killed and SVG path reset by `useGSAP()`.

### 05. Fullscreen Navigation Overlay _(Implemented in Prompt 10)_

- **Trigger**: Floating circular magnetic trigger (`FloatingMenuButton`, revealed past `140px` scroll with `95px` hide hysteresis) or `MobileHeader` circular button (`< 768px`).
- **Initial State**: Drawer `xPercent: 100`, left normalized SVG edge (`NavigationCurve`, `viewBox="0 0 100 100"`, `1px` seam overlap) bowed outward (`depth: 96` desktop / `48` simplified), backdrop scrim `opacity: 0`, eyebrow `y: 10, opacity: 0`, hairline dividers `scaleX: 0`, oversized links `x: 52` (`24` simplified), `opacity: 0`.
- **Final State**: Drawer `xPercent: 0`, SVG edge flat (`depth: 0`), scrim `opacity: 1`, links `x: 0, opacity: 1`, `FloatingMenuButton` Electric Blue (`#455CE9`) morphed into `×` at `z-index: 72`.
- **Duration / Easing / Stagger**: Single coordinated GSAP timeline (`createNavigationOpenTimeline` / `createNavigationCloseTimeline`): open `0.78s power4.inOut`, curve flatten `power3.inOut`, links stagger `0.052s` (`0.54s power3.out`), close `0.56s power4.inOut`; supports mid-animation interruption (`fromCurrent: true`) without snapping.
- **Scroll Behavior**: Acquires transient `"navigation-menu"` scroll lock (`persistAcrossRouteChange: false`), hands off cleanly to `"page-transition"` on route navigation, and clears synchronously on `window.popstate` so browser Back/Forward scroll restoration remains pixel-accurate.
- **Desktop vs Mobile**: `min(45vw, 36rem)` desktop (`>= 1024px`), `min(62vw, 33rem)` tablet (`768px–1023px`), `100vw` mobile (`< 768px`); compact laptop height media rule (`max-height: 50rem`) keeps all 6 primary routes, `Resume ↗`, and bottom metadata above `720px`, while `[data-lenis-prevent]` enables smooth internal scrolling on landscape phones (`844×390`).
- **Reduced Motion**: Crisp `0.16s` opacity fade-in (`depth: 0`, no lateral slide) and instant dismissal on close.
- **Cleanup**: `Escape`, backdrop click, route commit, `popstate`, and unmount cleanly kill timelines, restore background `inert`, unlock scroll, and return keyboard focus to the originating trigger. See [NAVIGATION_ARCHITECTURE.md](./NAVIGATION_ARCHITECTURE.md).

### 06. Magnetic Buttons

- **Trigger**: `pointermove` inside button bounding box (and optional slight outer hit halo) -> `pointerleave`.
- **Initial State**: Outer circle `x: 0, y: 0`; inner text span `x: 0, y: 0`; hover fill circle `yPercent: 100`.
- **Final State**: Outer shifts `0.35×` pointer delta (`max ±24px`), inner text shifts `0.2×` pointer delta for depth parallax, fill circle rises to `yPercent: 0` (`#455CE9`); on leave, springs back to `0, 0` and fill exits upward (`yPercent: -100`).
- **Duration / Easing / Stagger**: Follow `0.45s power3.out` (`gsap.quickTo`); leave `0.75s elastic.out(1, 0.35)`; fill flood `0.42s power3.inOut`.
- **Scroll Behavior**: Independent of scroll; recalculates bounding rect lazily on `pointerenter` (never per-frame layout thrashing).
- **Desktop vs Mobile**: Active ONLY on `(hover: hover) and (pointer: fine)`. Disabled completely on touch devices (clean tactile color press only).
- **Reduced Motion**: Magnetic translation disabled; clean instant color transition retained.
- **Cleanup**: Remove event listeners and kill `quickTo` tweens in `useGSAP()` cleanup.

### 07. Custom Cursor

- **Trigger**: Global `pointermove` + interactive zones marked with `data-cursor="view" | "explore" | "drag" | "hidden"`.
- **Initial State**: Subtle `10px` `#455CE9` dot or hidden (`scale: 0`) until cursor enters an active preview target (keeping default cursor clean for editorial reading, expanding into `80px` circular `#455CE9` `"View"` pill over Work rows & case study visuals).
- **Final State**: Smoothly tracks pointer (`x`, `y` via `gsap.quickTo`), scales smoothly (`0 -> 1` or `10px -> 80px`) with centered white label.
- **Duration / Easing / Stagger**: Position `0.28s power3.out`; scale/label morph `0.25s power3.out`.
- **Scroll Behavior**: Fixed overlay (`z-index: var(--z-cursor)`, `pointer-events: none`); resets to idle on `pathname` change.
- **Desktop vs Mobile**: Never mounted when `(pointer: coarse)` or viewport `< 1024px`.
- **Reduced Motion**: Disabled completely; system pointer used exclusively.
- **Cleanup**: Global `window` pointer listeners removed and `quickTo` tweens killed on unmount.

### 08. Name Marquee _(Implemented & Refined in Prompts 11–12)_

- **Trigger**: Hero entrance handoff (`[data-hero-ready="true"]`) + continuous single GSAP `ticker` loop coordinated with the external scroll store (`useMarqueeVelocity`) and `IntersectionObserver` + `document.visibilitychange` (`useHeroVisibility`).
- **Initial State**: Single primary unit (`Sumit Thakur — `) plus dynamically calculated `aria-hidden="true"` + `inert` clones (`computeMarqueeCloneCount`, minimum `2`, scaling cleanly on ultrawide `2560px+` or compact scales).
- **Final State**: Seamless infinite loop wrapping modulo `unitWidth` (`wrapMarqueeOffset`) with relative phase preserved across resize, orientation change, zoom, and `document.fonts.ready` (`preserveRelativeMarqueeOffset`); downward scroll drives default left (`-1`), upward scroll smoothly reverses right (`+1`), idle smoothly returns to resting base speed (`48 px/s` desktop / `34 px/s` mobile) and resting direction.
- **Duration / Easing / Damping**: Frame-rate-independent exponential smoothing (`directionLerpSec: 0.42s`, `velocityLerpSec: 0.36s`), velocity clamped to `1.0×`–`2.5×` (`0` velocity boost on mobile/simplified profiles).
- **Scroll & Offscreen Behavior**: Automatically pauses when scrolled out of viewport (`[data-marquee-active="false"]`), when the browser tab is hidden (`document.hidden`), or when manually paused via `HeroMotionControl` (preserving exact pixel coordinate with zero reset).
- **Reduced Motion**: Transitions live without reload into static centered `Sumit Thakur`, hiding `HeroMotionControl` and clearing transforms.
- **Cleanup**: Removes GSAP ticker callback, disconnects `ResizeObserver` & `IntersectionObserver`, and removes `visibilitychange`/`orientationchange` listeners on unmount. See [MARQUEE_SYSTEM.md](./MARQUEE_SYSTEM.md).

### 08b. Orthographic 3D Wireframe Globe & Availability Pulse _(Implemented in Prompt 13)_

- **Trigger**: Hero entrance handoff (`[data-hero-ready="true"]`) shares unified `HeroEntrance` pause & visibility state (`isDecorativeMotionPaused`) with the name marquee and availability pulse.
- **Globe Geometry & Rotation**: 6 projected front/back longitude meridians + 5 static pitched latitude parallels inside a clipped `100×100` SVG sphere (`14°` axial tilt, `14°` viewing pitch), updating `<path d="...">` directly on GSAP's single ticker (`11s` linear cycle, half-rate on mobile/simplified profiles, restrained `1.85×` hover boost on fine-pointer desktops).
- **Availability Pulse**: Lightweight CSS keyframe ring (`3.2s` cycle, `opacity: 0.55 -> 0`, `scale: 1 -> 2.35`), strictly omitted on `unavailable`/`hidden` states, paused via `[data-motion-paused="true"]`, and disabled under `prefers-reduced-motion: reduce`. See [GLOBE_ANIMATION.md](./GLOBE_ANIMATION.md).

### 09. Image Parallax

- **Trigger**: Image container enters viewport (`ScrollTrigger`: `start: "top bottom"`, `end: "bottom top"`).
- **Initial State**: Inner media element scaled slightly (`1.12`) and shifted `yPercent: -6` inside `overflow-hidden` frame.
- **Final State**: Scrubbed smoothly to `yPercent: +6` across scroll range.
- **Duration / Easing / Stagger**: Continuous `scrub: 0.7`, `ease: "none"`.
- **Scroll Behavior**: Driven directly through Lenis-synchronized `ScrollTrigger`.
- **Desktop vs Mobile**: Full `±6%` parallax on desktop (`>= 1024px`); reduced (`±2%`) or disabled on mobile (`< 1024px`) for battery and frame stability.
- **Reduced Motion**: Static `scale: 1, yPercent: 0` inside clean frame.
- **Cleanup**: Scoped inside `useGSAP()` with `gsap.matchMedia()` so desktop triggers automatically revert if viewport resizes below `1024px`.

### 10. Text Line Reveal & Editorial Introduction Choreography _(Implemented in Prompt 14)_

- **Trigger**: Section enters viewport (`ScrollTrigger`: `start: "top 80%"`, `once: true`, `fastScrollEnd: true`), or immediately if already in viewport / focused via keyboard `Tab` (`focusin` safeguard) / triggered via Section 32 Replay.
- **Initial State**: GSAP 3.15 `SplitText` (`type: "lines"`, `mask: "lines"`, `autoSplit: true`, `aria: "none"`) wraps responsive lines in overflow-clipped masks cushioned by `0.08em` bottom padding so descenders never clip; inner lines start at `yPercent: 110` (pure mask — zero translucent pre-scroll opacity), supporting paragraph at `y: 22, opacity: 0`, and action wrapper at `y: 18, opacity: 0`.
- **Final State**: Single coordinated GSAP timeline (`createIntroductionReveal`) animates lines (`0.85s power3.out`, `0.085s` stagger), description (`t = 0.14s`, `0.72s power3.out`), and circular CTA reveal (`t = 0.22s`, `0.72s power3.out`) to settled positions and clears inline props cleanly.
- **Isolated Circular CTA Parallax & Curved Fill**: Outer `[data-intro-parallax-wrapper]` scrubs `y: +26px -> -26px` (`scrub: 0.75`, fine-pointer desktops only); `<Magnetic>` applies `quickTo` outer (`max 22px`, `0.62s` return) & inner text offset (`0.18`); `attachCurvedCircleFill` sweeps a `150% × 150%` circular Electric Blue dome (`x: 0, y: 0, yPercent: 106 -> 0 -> -106`, `0.5s`/`0.46s power3.inOut`) across both pointer hover and `:focus-visible`.
- **Desktop vs Mobile**: Mobile (`simplified`) trims reveal duration (`0.62s`, `0.06s` stagger) and disables parallax/magnetic physics; waits for `document.fonts.ready` before splitting and preserves revealed state across live `autoSplit` resizes.
- **Reduced Motion**: Skips splitting, parallax, magnetic, and curved fill; text stays immediately visible and circular button uses a solid `#455CE9` hover/focus fallback.
- **Cleanup**: Kills timelines, removes `focusin` and pointer listeners, kills `ScrollTrigger`, and calls `split.kill()` + `split.revert()` on unmount. See [INTRODUCTION_ARCHITECTURE.md](./INTRODUCTION_ARCHITECTURE.md).

### 11. Project Hover Preview & Selected Work Choreography _(Implemented in Prompt 15)_

- **Trigger**: Fine-pointer desktop enters `#selected-work` list rows (`FeaturedProjectList` -> `useProjectHover` -> `ProjectPreviewProvider` + `CursorProvider`).
- **Initial State**: Single shared portal preview in `document.body` (`400×300px`, `z-preview: 20`, `pointer-events: none`, `aria-hidden="true"`) hidden at `scale: 0.82, opacity: 0`; circular `#455CE9` `"View"` cursor (`84px`, `z-cursor: 60`) at `scale: 0, opacity: 0`.
- **Fresh Entrance & Tracking**: On `hidden -> visible`, `snapTo` snaps `quickX`/`quickY` cleanly to current pointer coordinates via `quickX(x, x); quickX.tween.progress(1)` (never calling `killTweensOf`) and `animatePreviewReelIndex(..., { immediate: true })` snaps the vertical reel to `-activeIndex * 100` so no distant fly-in or wrong project ever flashes; subsequent pointer motion glides at `0.45s power3.out` (`24px` viewport margin / `88px` top header clearance) beneath the nimble `0.16s` `"View"` cursor for subtle 2-layer depth.
- **Row Shift & Vertical Reel Switching**: Hovered row title translates `-14px` left, category translates `+8px` right (`0.4s`, `opacity: 0.42`); moving across rows slides the vertical reel (`0.52s power3.inOut`, `overwrite: "auto"`) with instantaneous rapid zig-zag interruption recovery. Keyboard `:focus-visible` retains `opacity: 1` + Electric Blue (`#455CE9`) title contrast + `2px` focus ring.
- **Scroll Reveal & Exit Guarantees**: Restrained ScrollTrigger reveal (`createSelectedWorkReveal`, `start: "top 90%"`, `0.72s power3.out`, `0.085s` stagger, `focusin` safeguard); preview and `"View"` cursor auto-dismiss on pointer leave, navigation drawer open, route transition, hidden browser tab (`visibilitychange`), touch input, or scroll-away.
- **Desktop vs Mobile & Reduced Motion**: Mobile (`< 768px`), tablet (`768px–1023px`), coarse-pointer devices, and `prefers-reduced-motion: reduce` automatically render the clean visible `4:3` editorial thumbnail gallery using the exact same single `<TransitionLink>` list (zero duplicate links, zero floating overlay). See [PROJECT_PREVIEW_SYSTEM.md](./PROJECT_PREVIEW_SYSTEM.md) and [CURSOR_ARCHITECTURE.md](./CURSOR_ARCHITECTURE.md).

### 12. Project Filtering & List/Grid Layout Transitions _(Implemented in Prompt 16)_

- **Trigger**: Category filter pill click (`All`, `Full-Stack`, `AI & Automation`, `Web Development`, `Digital Products`), circular List/Grid view switcher (`>= 768px`), or Browser `Back`/`Forward` across `?category=...` URL states on `/work`.
- **Architecture**: Single unified `<ul data-work-archive-list data-view-mode>` containing stable `<li data-flip-id={project.id}>` items driven by GSAP 3.15 `Flip` (`useProjectLayoutTransition`, `projectFiltering.ts`, `projectLayout.ts`).
- **Capture -> Commit -> Animate**: Synchronously closes floating preview & `"View"` cursor, kills any active Flip timeline, strips residual inline Flip styles, and captures `Flip.getState(items, { simple: true })` before React state commits; post-commit `useLayoutEffect` runs `Flip.from(state, { duration: 0.54s filter / 0.66s view, ease: "power3.inOut", stagger: 0.03s, simple: true })` plus upward `onEnter` (`y: 22 -> 0`) or Grid media reveal (`0.58s power3.out`).
- **Page Entrance**: `createWorkEntranceTimeline` waits for `waitForFontsReady()` AND `!isPreloaderActive && routeTransitionPhase === "idle"`, revealing masked `SplitText` `<h1>` lines (`0.85s power3.out`, `0.075s` stagger) followed by toolbar and project archive.
- **Scroll & Reduced Motion**: `stabilizeArchiveScrollAfterTransition()` calls `lenis.resize()`, clamps `scrollY` only if document height shrank below current scroll, and calls `refreshScrollTrigger()`. Under `prefers-reduced-motion: reduce`, Flip & entrance animations bypass cleanly for instant layout updates and solid `#455CE9` hover fallbacks. See [PROJECT_LAYOUT_TRANSITIONS.md](./PROJECT_LAYOUT_TRANSITIONS.md).

### 13. Navigation Link Hover

- **Trigger**: `pointerenter` / `:focus-visible` on header and drawer navigation links.
- **Initial State**: Centered `5px` circular indicator dot beneath link at `scale: 0` (`scale: 1` for current active route); link text resting.
- **Final State**: Indicator dot scales to `1` (`#1C1D20` on light, `#FFFFFF` on dark); subtle magnetic shift (`±6px`) on desktop pointer; `"© Sumit Thakur"` brand mark slides subtle `"Code by Sumit"` / `"Sumit Thakur"` editorial reveal on hover.
- **Duration / Easing / Stagger**: `0.28s`, `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Scroll Behavior**: Active state driven deterministically by `usePathname()`.
- **Desktop vs Mobile**: Hover dot & subtle magnetic shift on desktop; clean active indicator + tap highlight on mobile drawer.
- **Reduced Motion**: Instant active/hover dot visibility with zero translation.
- **Cleanup**: Primarily pure CSS transitions; any magnetic hook cleaned via `useGSAP()`.

### 14. Contact Field Interactions

- **Trigger**: Focus, typing (populated value), blur, or Zod validation state on numbered Contact fields (`01`–`06`).
- **Initial State**: Bottom border `rgba(255,255,255,0.2)`, Electric Blue `#455CE9` underline overlay at `scaleX(0)` (`transform-origin: left`), field label `opacity: 1`.
- **Final State**: On focus, Electric Blue underline expands cleanly to `scaleX(1)` (`0.35s`); once field contains value, question label softens gently to `opacity: 0.5` so user input becomes primary contrast (`#FFFFFF`); error state highlights `#F87171` hairline + inline `aria-describedby` message.
- **Duration / Easing / Stagger**: `0.3s`, `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Scroll Behavior**: Pure CSS + React Hook Form state (zero scroll interference).
- **Desktop vs Mobile**: Identical underline/opacity interaction; `>= 48px` input tap area and mobile-appropriate `inputMode` (`email`, `text`).
- **Reduced Motion**: Instant border/opacity change (`0.01ms` CSS guard).
- **Cleanup**: Pure CSS state transitions — zero JS memory footprint.

### 15. Footer Reveal

- **Trigger**: Global dark CTA footer approaches viewport (`ScrollTrigger`: `start: "top bottom"`, `end: "bottom bottom"`).
- **Initial State**: Upper convex light curve (`height: 110px`), footer inner content offset slightly (`y: -90px`), circular magnetic `"Get in touch"` button translated slightly left (`x: -60px`).
- **Final State**: Curve flattens smoothly (`height: 0px`), footer content aligns (`y: 0`), circular `"Get in touch"` button settles cleanly (`x: 0`).
- **Duration / Easing / Stagger**: Scrubbed continuously (`scrub: true`, `ease: "none"`).
- **Scroll Behavior**: Synchronized seamlessly to Lenis scroll via `ScrollTrigger`.
- **Desktop vs Mobile**: Full curved flattening + button lateral parallax on desktop (`>= 1024px`); clean static footer reveal without heavy parallax/curve shifts on mobile.
- **Reduced Motion**: Flat boundary, all footer elements rendered statically at `0, 0`.
- **Cleanup**: Scoped inside `gsap.matchMedia()` + `useGSAP()`.

### 16. Next Project Transition

The shared split-text primitive reveals the title over 0.9 s. The divider draws over 0.82 s. A registered still image reveals inside its frame and gently expands from 0.62 to 1 as the stable frame reaches the viewport on fine-pointer desktops. Hover moves the title horizontally by 9 px, the arrow by 5 px diagonally and the image to 1.03 scale. The magnetic wrapper, hover arrow and image transforms each own their own element.

Activating a project link mounts one curved curtain, covers in 0.46 s, waits for the destination DOM and scroll and uncovers in 0.49 s. Reduced motion skips the curtain and decorative movement. Small and touch viewports show the full preview immediately at its responsive size. GSAP contexts, the divider observer and the route coordinator own cleanup. [Project route transitions](./PROJECT_TRANSITION_SYSTEM.md)

### 17. Background Colour Transition

- **Trigger**: Scroll crossing between contrasting editorial bands (or declarative `[data-surface]` boundaries across sections).
- **Initial State**: Section surfaces default to explicit tokens (`#999D9E` -> `#F1F1F1` -> `#FFFFFF` -> `#F1F1F1` -> `#1C1D20`). Where smooth ambient body-color handoff enhances storytelling (e.g., transitioning into the Dark Charcoal CTA band), `ScrollTrigger` (`start: "top 60%"`, `end: "top 25%"`) interpolates wrapper background smoothly.
- **Final State**: Target surface token locked cleanly with matching foreground/border tokens (`--surface-fg`, `--surface-border`).
- **Duration / Easing / Stagger**: `0.55s power2.out` (threshold toggle) or clean static `[data-surface]` boundaries (preferred default to avoid mid-transition text contrast drops!).
- **Scroll Behavior**: Uses `ScrollTrigger` `onEnter` / `onLeaveBack` threshold toggles rather than continuous frame-by-frame body `background-color` repaints.
- **Desktop vs Mobile**: Static crisp `[data-surface]` alternation on mobile (zero paint overhead).
- **Reduced Motion**: Always crisp static `[data-surface]` section boundaries.
- **Cleanup**: Reverts inline background styles cleanly via `useGSAP()` on route unmount.

---

## 18. Dynamic Project Case Study Entrance & Route Lifecycle (Prompt 17)

- **Module**: `src/lib/animations/caseStudy.ts` (`createCaseStudyEntranceTimeline`) coordinated by `src/components/projects/case-study/ProjectCaseStudyController.tsx`.
- **Readiness Gate**: Waits for `!isPreloaderActive && routeTransitionPhase === "idle"` and `waitForFontsReady()` so entrance motion never plays hidden behind the preloader or route curtain.
- **Choreography (`~0.95s` full / `~0.65s` simplified)**:
  1. `[data-cs-eyebrow]` rises (`10px → 0`, `opacity: 0 → 1`, `0.5s`).
  2. `[data-cs-title]` reveals via responsive GSAP 3.15 `SplitText` masked lines (`type: "lines"`, `mask: "lines"`, `aria: "none"`, `yPercent: 108 → 0`, `0.86s`, `0.072s` stagger, `power3.out`). `.cs-title` uses `display: flow-root` so descender mask padding never collapses out of `<h1>` (**CLS `0.00`**, Lighthouse Desktop & Mobile **100/100**).
  3. `[data-cs-metadata]` enters (`y: 22 → 0`, `opacity: 0 → 1`, `t = 0.2s`).
  4. `[data-cs-external-cta]` scales/fades cleanly (`scale: 0.9 → 1`, `t = 0.28s`) when verified public links exist.
  5. `[data-cs-cover]` enters (`y: 22 → 0`, `opacity: 0 → 1`, `t = 0.32s`) and invokes `refreshScrollTrigger()` when verified media settles.
- **Dynamic Slug Transitions (`/work/staffsphere` → `/work/relay`)**: Keying `ProjectCaseStudy` by `project.id` kills active timelines, reverts `SplitText`, clears inline props, resets custom cursor state (`resetCursor()`), refreshes `ScrollTrigger`, and syncs `navigationTheme` cleanly with zero stale animations or duplicate Lenis instances.
- **Reduced Motion**: Bypasses entrance timeline completely and displays all case study content immediately at full visibility.

## Storytelling motion

The case study controller creates and cleans up one viewport observer and scoped GSAP context for each article. Headings, timelines and opted-in diagrams make a subtle one-time entrance. Elements are visible before JavaScript enhancement. Features animate the incoming panel after synchronous selection. Native disclosures refresh ScrollTrigger with its existing coalesced refresh helper. Animated comparisons use a measured baseline and stop after the final value. Live reduced-motion changes clear active effects.

---

## 19. Cinematic Project Media Motion (Prompt 18)

| Effect               | Module                     | Spec                                                                                                                                    |
| -------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Hero entrance        | `caseStudy.ts`             | eyebrow 0.5s → SplitText lines 1.05s/0.08 stagger `power4.out` → subtitle 0.6s → metadata 0.7s/0.08 stagger → action scale 0.9→1 (0.6s) |
| Cover reveal         | `mediaReveal.ts` (`scale`) | frame-clipped scale 1.06→1, 1.15s `power3.out`; image visible immediately (LCP-safe)                                                    |
| Section media reveal | `mediaReveal.ts` (`clip`)  | `clip-path inset(10% 0 0 0)→0` + scale 1.05→1, 1.05s `power3.inOut`, once at `top 88%`; CSS fail-open after 2.6s                        |
| Device entrance      | global `Reveal`            | slide-up 48/64px, 0.95s, phone stagger 0.12s                                                                                            |
| Parallax             | `mediaParallax.ts`         | desktop ≤64px / mobile ≤18px, scrub 0.9, overscan-clamped, auto-disabled when unsafe                                                    |
| Gallery slide        | `gallery.ts`               | `scrollLeft` tween 0.62s `power3.inOut`, kill-and-restart on rapid input                                                                |
| Lightbox             | `lightbox.ts`              | enter 0.42s / exit 0.32s, stage scale 0.96→1                                                                                            |

All motion disabled/instant under reduced motion; cleanup on route change, project change, unmount; no new ticker or Lenis instance.

---

## 20. About Page Editorial Motion & Transform Ownership (Prompt 21)

| Sequence                                    | Module / Hook                                                                                   | Trigger & Timing                                                                                                                                                                                                                                                                                           | Transform Layer & Cleanup                                                                                                                                                     |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **About Hero Entrance**                     | `src/lib/animations/aboutHero.ts` (`createAboutHeroEntrance`), `useAboutHeroAnimation`          | Fires once `!isPreloaderActive && transitionPhase === "idle"` and `waitForFontsReady()`: optional eyebrow (`0.48s`) → masked `SplitText` `<h1>` lines (`1.0s`, `0.09s` stagger, `power3.out`) → divider `scaleX: 0 → 1` (`0.9s`, `power3.inOut`) → globe entrance `scale: 0.85 → 1` (`0.8s`, `power3.out`) | `SplitText` (`aria: "none"`) killed & reverted on unmount; inline `transform`/`opacity` cleared post-complete                                                                 |
| **About Globe Scroll Drift & Spin**         | `createAboutGlobeScrollParallax` + reused `AnimatedGlobe`                                       | Continuous orthographic rotation (`11s/rev`) on single global GSAP ticker + desktop-only subtle `26px` scrubbed `ScrollTrigger` drift                                                                                                                                                                      | `GlobeEntrance` (`scale`/`opacity`) strictly separated from `GlobeParallax` (`y`) and `AnimatedGlobe` (SVG `<path d>`); auto-pauses offscreen, tab-hidden, and reduced motion |
| **Personal Intro Reveal**                   | `src/lib/animations/aboutPortrait.ts` (`createAboutIntroReveal`), `useAboutIntroAnimation`      | Once on scroll (`top 82%`, `fastScrollEnd: true`, or immediately if already in view / keyboard `focusin`): masked `SplitText` lead lines (`0.88s`, `0.075s` stagger) + gentle `20px` rise on paragraphs, details & action                                                                                  | Scoped `SplitText` + `ScrollTrigger` disposal on unmount or live motion-preference change                                                                                     |
| **Portrait Reveal, Parallax & Micro-Depth** | `MediaReveal` + `createAboutPortraitParallax` + `PointerParallax`                               | `MediaReveal` (`clip` or LCP-safe `scale` `1.08 → 1`), overscan-clamped `ScrollTrigger` `y` (desktop ≤ `48px`, tablet ≤ `24px`, mobile `0px`, `scrub: 0.95`), optional fine-pointer `5px` `PointerParallax`                                                                                                | 4 strictly isolated wrappers (`Layout` → `RevealMask` → `Parallax` → `Pointer`); `ResizeObserver` disconnects cleanly                                                         |
| **Signature Draw / Wordmark Reveal**        | `src/lib/animations/personalSignature.ts` (`createSignatureAnimation`), `useSignatureAnimation` | Once at `top 90%` (+ `onRefresh` guard for live viewport resize): sequential `stroke-dasharray`/`stroke-dashoffset` draw (`1.4s`, `power2.inOut`) for `stroke-svg`; pure `clip-path` wipe at `opacity: 1` (`0.85s`) for filled/raster/wordmark                                                             | Preserves drawn state permanently; zero opacity dimming (16.9:1 contrast at all times); instant under reduced motion                                                          |
| **Route Curtain Integration**               | `resolveRouteTransitionTitle()` (`src/lib/animations/navigation.ts`) + `TransitionProvider`     | Navigating to `/about` from Homepage `About me`, Header `About`, or Navigation Drawer `About` displays canonical `"About"` on the existing curved SVG curtain before lifting to reveal `AboutHero`                                                                                                         | Reuses single global `ProjectRouteCurtain` and `TransitionProvider`; zero duplicate overlay                                                                                   |

---

## 21. Personal Biography & Editorial Storytelling Motion (Prompt 22)

All Prompt 22 animations reuse the single global GSAP (`ScrollTrigger`, `SplitText`) + single global Lenis engine with scoped `gsap.context()` cleanup and zero per-frame React state updates:

| Sequence                              | Module / Hook                                                                                                     | Trigger & Timing                                                                                                                                                                                                                                                                                                                       | Transform Layer, Contrast & Cleanup                                                                                                                                                     |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chapter Header & Prose Reveal**     | `src/lib/animations/biography.ts` (`createBiographyHeaderReveal`, `createChapterReveal`), `useBiographyAnimation` | Progressive enhancement only (default SSR visibility `opacity: 1`). Once at `top 84%` (`fastScrollEnd: true`): masked `SplitText` (`aria: "none"`) chapter heading (`0.92s`, `0.09s` stagger) + gentle `18px` vertical settle (`0.65s`) on narrative blocks                                                                            | Inline `transform`/`opacity` cleared on settle; `SplitText` reverted cleanly on unmount, resize, or motion preference change                                                            |
| **Active Chapter Detection**          | `src/hooks/useActiveChapter.ts`                                                                                   | One scoped `ScrollTrigger` per published chapter (`start: "top 42%"`, `end: "bottom 42%"`) handling both downward (`onEnter`) and upward (`onEnterBack`) traversal + `hashchange` sync                                                                                                                                                 | Never moves keyboard focus on scroll; kills only its own chapter triggers on unmount                                                                                                    |
| **GPU Reading Progress Track**        | `src/hooks/useBiographyProgress.ts` + `BiographyReadingProgress`                                                  | Single `ScrollTrigger` spanning the biography stream (`start: "top 24%"`, `end: "bottom 78%"`, `scrub: true`), writing directly via `gsap.set(fillEl, { scaleY })`                                                                                                                                                                     | GPU transform only (`transform-origin: top`), zero React re-renders, zero layout thrash; unmounts cleanly under reduced motion                                                          |
| **Editorial Media Reveal & Parallax** | `src/lib/animations/editorialMedia.ts`, `useEditorialMediaAnimation`                                              | Reveal mask `clip-path: inset(0% 0% 100% 0%) → inset(0% 0% 0% 0%)` (`1.1s`) + scrubbed `ScrollTrigger` `y` parallax clamped to `44px` desktop / `22px` tablet / `0px` mobile (`scrub: 0.9`) with matching overscan scale                                                                                                               | Strictly separated wrappers: `EditorialImageLayout` → `ImageRevealMask` (`clip-path`) → `ImageParallaxLayer` (`y`/`scale`) → `next/image`                                               |
| **WCAG-Safe Statement Line Emphasis** | `src/lib/animations/personalStatement.ts` (`createPersonalStatementEmphasis`)                                     | Unpinned `ScrollTrigger` (`scrub: 0.8`) over `SplitText` (`type: "lines"`, `aria: "none"`). Initializes all lines uniformly via `gsap.set(lines, { color: fromColor })` before `.to(lines, { color: toColor, duration: 0.45, stagger: 0.16, ease: "none" })` so illumination flows strictly top-to-bottom (`Line 1 → Line 2 → Line 3`) | Dark `#1C1D20`: `#A4A7AD` (**7.1:1 AAA**) → `#FFFFFF` (**16.9:1**); Light `#FFFFFF`: `#66686B` (**5.55:1 AA**) → `#1C1D20` (**16.9:1**); instant full ink under reduced motion or no-JS |
| **In-Page Chapter Anchor Scroll**     | `src/hooks/useBiographyNavigation.ts`                                                                             | Calls global `scrollToAnchor(hash, { updateHash: true, headerOffset: -96, immediate: isReducedMotion, focusTarget: isKeyboard })` via the single Lenis instance                                                                                                                                                                        | Zero route transition curtain invoked; preserves Browser Back/Forward hash history                                                                                                      |

---

## 22. Professional Experience & Career Timeline Motion (Prompt 23)

All Prompt 23 motion runs on the single global GSAP (`ScrollTrigger`, `SplitText`) + single global Lenis engine with scoped `useGSAP({ scope: ref })` cleanup and zero per-frame React state updates:

| Sequence                                 | Module / Component                                | Trigger & Timing                                                                                                                                                                                                                                                                                                                                                                                                          | Transform Layer, Recalculation & Cleanup                                                                                                                      |
| ---------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Experience Hero Entrance**             | `src/components/experience/HeroEntrance.tsx`      | Waits for `(isPreloaderComplete \|\| preloaderState === "exiting") && (phase === "entering" \|\| phase === "idle")`: `.experience-eyebrow` (`0.48s` @ `0.02s`) → masked `.experience-title` `yPercent: 110 → 0` (`cinematic` @ `0.08s`) → `.experience-mark` gentle rotation settle (`-12deg → 0`) → `.experience-intro` & optional `.experience-overview` (`0.26s–0.32s`) → `.experience-rule` `scaleX: 0 → 1` (`0.85s`) | `clearProps: "transform,opacity"` post-complete; skipped cleanly under `reduced` motion                                                                       |
| **Vertical Timeline Progress Beam**      | `src/components/experience/TimelineMotion.tsx`    | Single `ScrollTrigger` from first `.experience-marker` (`center 40%`) to final `.experience-marker` (`clamp(center 40%)`), scrubbing `gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none" })` (`scrubSmooth`)                                                                                                                                                                                                      | Pure GPU `scaleY` (`transform-origin: center top`); dynamic height computed from live marker Y delta on `onRefresh`; `data-static` under reduced motion       |
| **Milestone & Career Index Detection**   | `TimelineMotion.tsx` (`update()`)                 | Compares `trigger.scroll() + window.innerHeight * 0.4` against cached marker center positions                                                                                                                                                                                                                                                                                                                             | Mutates `marker.dataset.state` (`upcoming`/`active`/`passed`) and `aria-current="location"` strictly on index change; zero scroll-time focus movement         |
| **Entry, Logo & Role Heading Reveals**   | `ExperienceTimeline.tsx` (`Reveal`, `TextReveal`) | `CompanyIdentity` (`start="top 98%"`, `0.5s`), `TextReveal` `<h3>` role title (`0.82s`, `0.08s` stagger, `start="top 98%"`), `Responsibilities` (`start="top 98%"`, `0.55s`)                                                                                                                                                                                                                                              | Play once; default SSR content remains visible without JS; never traps mobile blocks at low opacity                                                           |
| **Disclosure Expansion & Geometry Sync** | `experience.css` + `TimelineMotion.tsx`           | Native `<details>` with progressive `interpolate-size: allow-keywords` `block-size` (`450ms`) + `opacity` (`300ms`) transitions (`transition: none` on `:target` fragment jumps & reduced motion)                                                                                                                                                                                                                         | `ResizeObserver` + `toggle` + `transitionend` (`block-size`) + `520ms` settle timer + `document.fonts.ready` refresh ScrollTrigger cleanly after rapid clicks |
| **Career Index Anchor Jump**             | `TimelineMotion.tsx` (`onAnchor`)                 | Intercepts primary clicks on `.experience-navigation a[href^='#']` and invokes `scrollToAnchor(hash, { updateHash: true, immediate: simple, focusTarget: isKeyboard })`                                                                                                                                                                                                                                                   | Smooth Lenis scroll without route curtain; preserves modifier clicks and Browser Back/Forward (`history.state.experienceOpen`)                                |

---

## 23. Education Timeline, Flip Gallery & Fullscreen Credential Viewer Motion (Prompt 24)

All Prompt 24 animations reuse the single global GSAP (`ScrollTrigger`, `Flip`, `SplitText`) + single global Lenis + token-based scroll lock (`"credential-viewer"`):

| Sequence                                             | Module / Component                                          | Trigger & Timing                                                                                                                                                                                                                                                                        | Transform Layer, Recalculation & Cleanup                                                                                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Academic Timeline Progress Beam**                  | `src/components/education/EducationTimelineMotion.tsx`      | Mounts strictly when `records.length >= 2`. Single `ScrollTrigger` from first `.edu-marker` (`center 42%`) to final `.edu-marker` (`clamp(center 42%)`) scrubbing GPU `scaleY` (`0 → 1`)                                                                                                | Pure GPU `scaleY` (`transform-origin: center top`); dynamic marker Y delta on `onRefresh`; `ResizeObserver` + `document.fonts.ready`; `data-static` under reduced motion    |
| **Certification Category Flip Filtering**            | `src/components/credentials/CertificationGalleryClient.tsx` | Captures `[data-cred-flip]` bounds via `Flip.getState()` before filter state update, animates retained cards (`0.55s`, `power3.inOut`, `stagger: 0.03`) and fades in entering cards (`0.42s`)                                                                                           | Kills in-flight Flip timeline on rapid filter spam; calls `refreshScrollTrigger()` on settle; instant DOM update under reduced motion                                       |
| **Credential Viewer Shared-Element Entrance & Exit** | `src/components/credentials/CredentialViewer.tsx`           | Keyed React 19 session opens native `<dialog>.showModal()`, acquires `lockScroll("credential-viewer")`, hides custom cursor, animates FLIP-delta `x/y/scale` from `.cert-preview-frame` `DOMRect` (`0.52s`, `power3.out`, fallback `animateLightboxIn`), exits via `animateLightboxOut` | StrictMode & live reduced-motion guarded (`cleanupClosingRef` + `dialog.open` check + refs); always releases `"credential-viewer"` token on close, route change, or unmount |
| **Credential Switching, Zoom & Bounded Pan**         | `CredentialViewer.tsx`                                      | Horizontal slide/fade (`±28px`, `0.34s`, `power3.out`) on Next/Prev; GPU `translate3d(x, y, 0) scale(zoom)` across `[100%..300%]` with bounded pointer panning (`zoom > 1`)                                                                                                             | Resets zoom & pan on switch; reduced motion disables CSS `transition` ONLY while preserving `transform` so zoom & pan remain 100% functional                                |
| **Deep-Hash SplitText Early-Settle**                 | `src/lib/animations/text.ts` (`createSplitTextReveal`)      | Settles headings already above viewport (`rect.bottom <= 0`) immediately and uses `toggleActions: "play none none none"` without `once: true` self-kill                                                                                                                                 | Prevents uncaught GSAP `SplitText` `onSplit` errors on deep-hash navigation                                                                                                 |

---

## 23. Education Timeline, Flip Gallery & Fullscreen Credential Viewer Motion (Prompt 24)

All Prompt 24 animations reuse the single global GSAP (`ScrollTrigger`, `Flip`, `SplitText`) + single global Lenis + token-based scroll lock (`"credential-viewer"`):

| Sequence                                             | Module / Component                                          | Trigger & Timing                                                                                                                                                                                                                                                                        | Transform Layer, Recalculation & Cleanup                                                                                                                                    |
| ---------------------------------------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Academic Timeline Progress Beam**                  | `src/components/education/EducationTimelineMotion.tsx`      | Mounts strictly when `records.length >= 2`. Single `ScrollTrigger` from first `.edu-marker` (`center 42%`) to final `.edu-marker` (`clamp(center 42%)`) scrubbing GPU `scaleY` (`0 → 1`)                                                                                                | Pure GPU `scaleY` (`transform-origin: center top`); dynamic marker Y delta on `onRefresh`; `ResizeObserver` + `document.fonts.ready`; `data-static` under reduced motion    |
| **Certification Category Flip Filtering**            | `src/components/credentials/CertificationGalleryClient.tsx` | Captures `[data-cred-flip]` bounds via `Flip.getState()` before filter state update, animates retained cards (`0.55s`, `power3.inOut`, `stagger: 0.03`) and fades in entering cards (`0.42s`)                                                                                           | Kills in-flight Flip timeline on rapid filter spam; calls `refreshScrollTrigger()` on settle; instant DOM update under reduced motion                                       |
| **Credential Viewer Shared-Element Entrance & Exit** | `src/components/credentials/CredentialViewer.tsx`           | Keyed React 19 session opens native `<dialog>.showModal()`, acquires `lockScroll("credential-viewer")`, hides custom cursor, animates FLIP-delta `x/y/scale` from `.cert-preview-frame` `DOMRect` (`0.52s`, `power3.out`, fallback `animateLightboxIn`), exits via `animateLightboxOut` | StrictMode & live reduced-motion guarded (`cleanupClosingRef` + `dialog.open` check + refs); always releases `"credential-viewer"` token on close, route change, or unmount |
| **Credential Switching, Zoom & Bounded Pan**         | `CredentialViewer.tsx`                                      | Horizontal slide/fade (`±28px`, `0.34s`, `power3.out`) on Next/Prev; GPU `translate3d(x, y, 0) scale(zoom)` across `[100%..300%]` with bounded pointer panning (`zoom > 1`)                                                                                                             | Resets zoom & pan on switch; reduced motion disables CSS `transition` ONLY while preserving `transform` so zoom & pan remain 100% functional                                |
| **Deep-Hash SplitText Early-Settle**                 | `src/lib/animations/text.ts` (`createSplitTextReveal`)      | Settles headings already above viewport (`rect.bottom <= 0`) immediately and uses `toggleActions: "play none none none"` without `once: true` self-kill                                                                                                                                 | Prevents uncaught GSAP `SplitText` `onSplit` errors on deep-hash navigation                                                                                                 |

---

## Prompt 25 Animation Additions & GSAP 3.15 Deep-Hash Fix

- **New Motion Integrations (Zero Duplicate Engines)**:
  - `PersonalPhilosophySection`: `TextReveal` masked headline (`1.0s`, `0.1s` stagger) + reused `createPersonalStatementEmphasis()`.
  - `CoreValuesSection`: GSAP height/opacity/displacement accordion (`0.48s` open / `0.34s` close, `power3.inOut`) with `gsap.killTweensOf` rapid-click safety and batched `refreshScrollTrigger()`.
  - `BeyondCodingSection`: Reused `FloatingPreview` & optional global `Marquee` (`35px/s`).
  - `LifestyleGallery`: Reused `MediaReveal`, `ParallaxMedia`, and shared `ProjectLightbox` animations (`animateLightboxIn/Out`).
  - `AboutConclusion`: Scroll-flattening SVG curve (`depth: 92 -> 18`, desktop only, static under reduced motion) + isolated `AboutContactButton` `42px` vertical parallax around `CircularMagneticButton`.
  - `AboutPageCoordinator`: Single ScrollTrigger GPU `scaleX` reading progress + scroll-snapshot dark/light nav surface probe.
- **GSAP `3.15.1` Deep-Hash `ScrollTrigger` Race Fix**: Removed redundant `once: true` alongside `toggleActions: "play none none none"` in `Reveal.tsx`, `StaggerReveal.tsx`, `ImageReveal.tsx`, `SectionTransition.tsx`, and `FooterReveal.tsx`, and added fail-open guards in `src/lib/animations/text.ts` — preventing GSAP `ScrollTrigger.js:1374` (`curTrigger.end` undefined after `_triggers.splice`) on deep-hash navigation (`/design-system#education-credentials` live-verified `0` console errors).

---

## 24. Skills Page, Explorer Flip & Technology Details Motion (Prompt 26)

All Prompt 26 animations reuse the single global GSAP (`Flip`, `ScrollTrigger`, `SplitText`) + single global Lenis + `lockScroll` infrastructure (zero new RAF loops, zero duplicate animation engines, zero WebGL):

| Sequence                                 | Module / Component                                              | Trigger & Timing                                                                                                                                                                    | Transform Layer & Cleanup                                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Skills Hero Entrance**                 | `SkillsHero.tsx`                                                | Waits for `!isPreloaderActive && routePhase === "idle"` + fonts ready: `TextReveal` masked `<h1>` (`1.05s`, `0.1s` stagger), description settle (`0.7s`), `scaleX` divider (`0.8s`) | Scoped `useGSAP`; instant visible fallback under reduced motion or no-JS                                                                        |
| **Featured Stack & Capabilities Reveal** | `FeaturedTechnologyStack.tsx`, `EngineeringCapabilitiesSection` | Single grouped `StaggerReveal` (`0.75s` / `0.07s` stagger for featured tiles; `0.8s` / `0.1s` stagger for dark capability rows)                                                     | One trigger per group instead of per-icon triggers; clears inline props on settle                                                               |
| **Explorer Filter & Grid/List Flip**     | `TechnologyExplorer.tsx`                                        | Captures `[data-tech-flip-id]` via `Flip.getState()` prior to category/usage/search/view updates, animating via `Flip.from()` (`0.55s` filter / `0.65s` view, `power3.inOut`)       | Kills in-flight Flip animations on rapid input, calls batched `refreshScrollTrigger()`, instant DOM switch under reduced motion                 |
| **Technology Card & Icon Hover**         | `src/styles/skills.css`                                         | Pure CSS transitions (`0.35s`) shifting monochrome `#1C1D20` icon to official `brandColor` (`scale(1.06)`, `translateY(-2px)`) and inverting card surface cleanly                   | Zero per-hover GSAP timelines or React state updates; disabled on touch & reduced motion                                                        |
| **Details Drawer Slide**                 | `TechnologyDetailsDrawer.tsx`                                   | Keyed `<dialog>.showModal()` + `lockScroll("technology-details")` + GSAP `xPercent: 100 -> 0` (`0.5s` enter / `0.35s` exit, `power3.out` / `power3.inOut`)                          | StrictMode `cleanupClosingRef` guard; releases scroll lock, resets cursor, and restores focus on close, Escape, backdrop click, or route change |
| **Optional Logo Marquee**                | `TechnologyLogoMarquee` (`SkillsSections.tsx`)                  | Reuses global GSAP `Marquee` (`40px/s`, disabled by default via `skillsConfig.marquee.enabled: false`)                                                                              | Auto-pauses offscreen and on hidden tab; exposes Pause/Resume button; static wrapped list under reduced motion                                  |

---

## 24. Skills Page, Explorer Flip & Technology Details Motion (Prompt 26)

All Prompt 26 animations reuse the single global GSAP (`Flip`, `ScrollTrigger`, `SplitText`) + single global Lenis + `lockScroll` infrastructure (zero new RAF loops, zero duplicate animation engines, zero WebGL):

| Sequence                                 | Module / Component                                              | Trigger & Timing                                                                                                                                                                    | Transform Layer & Cleanup                                                                                                                       |
| ---------------------------------------- | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Skills Hero Entrance**                 | `SkillsHero.tsx`                                                | Waits for `!isPreloaderActive && routePhase === "idle"` + fonts ready: `TextReveal` masked `<h1>` (`1.05s`, `0.1s` stagger), description settle (`0.7s`), `scaleX` divider (`0.8s`) | Scoped `useGSAP`; instant visible fallback under reduced motion or no-JS                                                                        |
| **Featured Stack & Capabilities Reveal** | `FeaturedTechnologyStack.tsx`, `EngineeringCapabilitiesSection` | Single grouped `StaggerReveal` (`0.75s` / `0.07s` stagger for featured tiles; `0.8s` / `0.1s` stagger for dark capability rows)                                                     | One trigger per group instead of per-icon triggers; clears inline props on settle                                                               |
| **Explorer Filter & Grid/List Flip**     | `TechnologyExplorer.tsx`                                        | Captures `[data-tech-flip-id]` via `Flip.getState()` prior to category/usage/search/view updates, animating via `Flip.from()` (`0.55s` filter / `0.65s` view, `power3.inOut`)       | Kills in-flight Flip animations on rapid input, calls batched `refreshScrollTrigger()`, instant DOM switch under reduced motion                 |
| **Technology Card & Icon Hover**         | `src/styles/skills.css`                                         | Pure CSS transitions (`0.35s`) shifting monochrome `#1C1D20` icon to official `brandColor` (`scale(1.06)`, `translateY(-2px)`) and inverting card surface cleanly                   | Zero per-hover GSAP timelines or React state updates; disabled on touch & reduced motion                                                        |
| **Details Drawer Slide**                 | `TechnologyDetailsDrawer.tsx`                                   | Keyed `<dialog>.showModal()` + `lockScroll("technology-details")` + GSAP `xPercent: 100 -> 0` (`0.5s` enter / `0.35s` exit, `power3.out` / `power3.inOut`)                          | StrictMode `cleanupClosingRef` guard; releases scroll lock, resets cursor, and restores focus on close, Escape, backdrop click, or route change |
| **Optional Logo Marquee**                | `TechnologyLogoMarquee` (`SkillsSections.tsx`)                  | Reuses global GSAP `Marquee` (`40px/s`, disabled by default via `skillsConfig.marquee.enabled: false`)                                                                              | Auto-pauses offscreen and on hidden tab; exposes Pause/Resume button; static wrapped list under reduced motion                                  |

---

## 25. Interactive Technology Ecosystem & Orbital Motion (Prompt 27)

All Prompt 27 animations share the single global GSAP `3.15.1` ticker (`addTrackedTickerCallback`), single Lenis runtime, and `useNavigationContext` / `usePageTransition` lifecycle (zero new RAF loops, zero React per-frame state updates, zero WebGL):

| Sequence                              | Module / Component                               | Trigger & Timing                                                                                                                                | Transform Layer & Cleanup                                                                                                                                                                |
| ------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ecosystem Entrance & Curve**        | `TechnologyEcosystemSection.tsx`                 | Reused `AboutConclusionCurve` + `TextReveal` headline (`1.05s`, `0.09s` stagger)                                                                | Scoped `useGSAP`; instant visible fallback under reduced motion                                                                                                                          |
| **Continuous Upright Orbital Motion** | `TechnologySpatialCanvas.tsx` + `orbitLayout.ts` | Single `addTrackedTickerCallback` advancing `elapsedOrbitSecRef` when `shouldOrbitRun(pauseReasons)` is true (`65s` CW / `90s` CCW / `115s` CW) | Pure GPU `translate3d(x, y, 0)` written directly to cached node wrapper DOM refs + synchronized SVG `<path d>` updates; icons stay upright natively; phase preserved across pause/resume |
| **Orbit <-> Connections Transition**  | `TechnologySpatialCanvas.tsx`                    | Single GSAP progress tween (`0.75s`, `power3.inOut`) interpolating live `coordsRef` snapshot to target Orbit/Cluster positions                  | Kills any prior in-flight tween immediately on rapid switching; instant switch under reduced motion                                                                                      |
| **One-Shot Animated Technology Beam** | `TechnologySpatialCanvas.tsx`                    | Fires once per explicit node selection on up to `2` verified active edges (`1.6s`, `0.18s` stagger, `power2.inOut`, `stroke-dashoffset`)        | Works identically at any angle; kills tweens on selection/mode change; disabled under reduced motion                                                                                     |
| **Information Panel Update**          | `EcosystemInformationPanel.tsx`                  | Vertical fade (`12px -> 0`, `0.3s`, `power3.out`) on selection/focus change                                                                     | Kills prior tween on rapid selection; instant update under reduced motion                                                                                                                |

---

## Prompt 28 — Services Page & Accordion Motion Architecture

- **Engine**: Reuses the single global GSAP 3.15.1 + ScrollTrigger + Lenis runtime (`AnimationProvider` / `ensureGsapRegistered()` / `refreshScrollTrigger()`). Zero duplicate ticker or Lenis instances introduced.
- **Hero (`ServicesHero`)**: Masked line `TextReveal` (`1.05s`, `0.10s` stagger) + delayed supporting copy `Reveal` (`0.70s`) + smooth `scrollToAnchor("#services-index")` anchor arrow.
- **Accordion (`ServicesAccordion`)**:
  - Expand: `0.55s` `power3.inOut` height from measured `getBoundingClientRect().height` -> `inner.scrollHeight`, settling to `height: "auto"` + `refreshScrollTrigger()`. Content enters with `18px` subtle upward displacement (`0.06s` delay).
  - Collapse: `0.45s` `power3.inOut` height -> `0` + `visibility: "hidden"` + `refreshScrollTrigger()`.
  - Rapid-click interruption safety: `gsap.killTweensOf([panel, inner])` + `overwrite: "auto"` eliminates stuck heights across rapid toggles.
  - Row hover displacement: `+12px` horizontal title shift (`0.35s` CSS ease) + Electric Blue `+`/`−` indicator transition.
  - Floating preview: Reuses `FloatingPreview` vertical reel (`380px` width, `0.45s` follow duration) strictly on fine-pointer desktop collapsed rows, automatically cleared on expand, menu open, route transition, window blur, and reduced motion.
- **Reduced Motion**: Immediate height/opacity switches (`0ms`), static curved dividers, disabled floating previews and magnetic parallax, full disclosure & contact parity preserved.

---

## Prompts 29–30 — Process Timeline, Visual Draw & FAQ Accordion Motion

- **Process Timeline (`ProcessExperience`)**: Single scoped `ScrollTrigger` driving GPU `scaleY` progress (`scrub: 0.7`, clamped `[0, 1]`) and threshold-crossing `activeIndex` updates (`0` per-frame React re-renders). Directional clipped counter (`0.4s power3.out`, latest-state-wins `gsap.killTweensOf`).
- **Diagram Connections (`ProcessConnectionPath`)**: Finite once-per-mount `stroke-dashoffset` draw (`1.1s power2.out`), static under `prefers-reduced-motion`, zero continuous background tickers.
- **FAQ Accordion (`ServiceFAQSection`)**: GSAP measured height expand (`0.45s`) / collapse (`0.35s`, `power3.inOut`) with `gsap.killTweensOf` interruption safety, `+6px` fine-pointer question hover shift, and `0.3s` vertical-bar `+`→`−` transition.
- **Layout Refresh Synchronization**: `ServicesAccordion` and `ServiceFAQSection` dispatch `portfolio:layout-settled` on settle; `ProcessExperience` listens alongside `ResizeObserver` and `document.fonts.ready` to recalculate chapter horizons cleanly.
