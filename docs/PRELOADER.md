# Cinematic Multilingual Preloader Architecture

> Status: **Implemented & Verified (Prompt 06)**.
> Primary visual reference: `https://dennissnellenberg.com/` (minimal `#1C1D20` canvas, centered `• Greeting` optical typography, asymmetric multilingual cadence, and smooth upward SVG curved curtain exit).

---

## 1. Architecture Overview

The preloader is built as a modular, strict-TypeScript subsystem layered cleanly onto the Prompt 05 GSAP + Lenis global animation runtime without adding any duplicate animation library or second RAF loop:

```text
src/
  types/preloader.ts                                # State machine, greeting, config & context types
  config/preloader.ts                               # Centralized 10-greeting config, timings, SVG geometry & RSC boot script
  lib/animations/preloader.ts                       # External readiness store, safe sessionStorage, SVG path math
  styles/preloader.css                              # 100dvh + safe-area shell, optical typography, script fallbacks, boot guard
  hooks/usePreloader.ts                             # Consumer hook for state, handoff subscription & replay controls
  components/animations/preloader/
    CurvedOverlay.tsx                               # Isolated reusable fullscreen SVG curved curtain (shared with Prompt 08)
    GreetingSequence.tsx                            # Overlapping CSS Grid visual greeting stage (0 layout jump, 0 per-frame re-renders)
    Preloader.tsx                                   # Single coordinated GSAP timeline (Stages 01–05) — unmounts after completion
    PreloaderProvider.tsx                           # State machine, session rules, scroll-lock token, Escape/inert focus & handoff
  app/design-system/PreloaderPlayground.tsx         # Dev-only Section 21 verification controls (404 in production)
```

### Root Provider Composition (`src/components/providers/AppProviders.tsx`)

```text
RootLayout (Server Component + fail-open pre-hydration boot script in <head>)
 └── AnimationProvider (GSAP + capabilities + preloader readiness projection)
      └── MotionProvider (<MotionConfig reducedMotion="user">)
           └── SmoothScrollProvider (single Lenis instance synced to gsap.ticker)
                └── PreloaderProvider (state machine + inert content guard + <Preloader />)
                     └── TransitionProvider (Prompt 08 curved page transition boundary)
```

---

## 2. Configurable Multilingual Greeting Sequence (`src/config/preloader.ts`)

All greetings live in `PRELOADER_GREETINGS` inside `src/config/preloader.ts`. No greetings or durations are hardcoded inside animation components.

| Step | ID                | Greeting      | Language | Duration | Script Fallback Stack                                                               |
| ---- | ----------------- | ------------- | -------- | -------- | ----------------------------------------------------------------------------------- |
| 01   | `hello-open`      | `Hello`       | `en`     | `360ms`  | `DM Sans` primary (`--font-sans-stack`)                                             |
| 02   | `namaste-hi`      | `नमस्ते`        | `hi`     | `140ms`  | `Kohinoor Devanagari`, `Noto Sans Devanagari`, `Devanagari Sangam MN`, `Nirmala UI` |
| 03   | `bonjour-fr`      | `Bonjour`     | `fr`     | `130ms`  | `DM Sans` primary                                                                   |
| 04   | `ciao-it`         | `Ciao`        | `it`     | `125ms`  | `DM Sans` primary                                                                   |
| 05   | `hola-es`         | `Hola`        | `es`     | `125ms`  | `DM Sans` primary                                                                   |
| 06   | `ola-pt`          | `Olá`         | `pt`     | `125ms`  | `DM Sans` primary                                                                   |
| 07   | `konnichiwa-ja`   | `こんにちは`  | `ja`     | `140ms`  | `Hiragino Sans`, `Hiragino Kaku Gothic ProN`, `Yu Gothic`, `Meiryo`, `Noto Sans JP` |
| 08   | `hallo-de`        | `Hallo`       | `de`     | `125ms`  | `DM Sans` primary                                                                   |
| 09   | `sat-sri-akal-pa` | `ਸਤ ਸ੍ਰੀ ਅਕਾਲ` | `pa`     | `155ms`  | `Mukta Mahee`, `Kohinoor Gurmukhi`, `Gurmukhi MN`, `Noto Sans Gurmukhi`, `Raavi`    |
| 10   | `hello-close`     | `Hello`       | `en`     | `280ms`  | `DM Sans` primary                                                                   |

### How to Edit Greeting Text or Animation Timings

1. **Change, add, or reorder greetings**: Edit `PRELOADER_GREETINGS` in `src/config/preloader.ts`. Each entry requires `{ id, text, lang, durationMs }` and optionally `{ fontFallback, ariaLabel }`. The GSAP timeline and `GreetingSequence` adapt automatically without touching component code.
2. **Adjust stage durations**: Edit `preloaderConfig.timings` in `src/config/preloader.ts`:
   - `initialFadeInMs` (default `180`): Stage 01 entrance of opening `"Hello"`.
   - `exitLeadDelayMs` (default `40`): Brief settle pause before Stage 04 exit begins.
   - `curvedExitDurationMs` (default `760`): Stage 04 SVG curved exit duration on desktop.
   - `mobileCurvedExitDurationMs` (default `680`): Stage 04 exit duration on mobile/touch.
   - `reducedMotionFadeMs` (default `160`): Opacity fade duration for the dev reduced-motion preview.
   - `failSafeTimeoutMs` (default `4800`): Bounded maximum wall-clock ceiling before fail-open dismissal.
3. **Adjust SVG curve depth**: Edit `preloaderConfig.curve.desktopDepth` (`30`) or `mobileDepth` (`18`) within `0..extraHeight` (`30`).
4. **Disable or alter session gating**: Toggle `preloaderConfig.enabled` or `preloaderConfig.playOncePerSession` in `src/config/preloader.ts`.

---

## 3. Coordinated 5-Stage GSAP Timeline

One single `gsap.timeline()` inside `Preloader.tsx` (scoped via `gsap.context()`) drives every stage:

| Stage | Name                  | Timing (Desktop)    | Visual Behavior                                                                                                                                                      |
| ----- | --------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 01    | **Initial Overlay**   | `0ms` – `180ms`     | `#1C1D20` overlay already visible via pre-hydration boot guard; `• Hello` fades/rises `12px` -> `0` (`power2.out`)                                                   |
| 02    | **Greeting Sequence** | `180ms` – `1605ms`  | Asymmetric cadence: opening `Hello` holds `360ms`, then steps through `नमस्ते` -> `ਸਤ ਸ੍ਰੀ ਅਕਾਲ` (`125ms`–`155ms` each) with crisp `45ms` `y: 6 -> 0` entrance          |
| 03    | **Final Greeting**    | `1605ms` – `1925ms` | Closing `• Hello` settles cleanly for `280ms` (+ `40ms` lead) before curtain lift                                                                                    |
| 04    | **SVG Curved Exit**   | `1925ms` – `2685ms` | Greeting stage rises (`y: -36`, `autoAlpha: 0`), curtain lifts (`yPercent: -102`, `power4.inOut`), and lower Bezier edge flattens (`depth: 30 -> 0`, `power3.inOut`) |
| 05    | **Page Handoff**      | `~2685ms`           | Overlay unmounts, `"preloader"` scroll lock releases, Lenis resumes, `ScrollTrigger.refresh()` runs, `#hash` anchors settle, and `onPreloaderComplete` fires         |

_(Measured live in Chrome: desktop `~2686ms–2693ms`, mobile/touch `~2604ms–2615ms` — squarely inside the `2–3s` target window.)_

---

## 4. Reusable `CurvedOverlay` SVG Architecture

`src/components/animations/preloader/CurvedOverlay.tsx` is built as an isolated visual primitive ready for direct reuse by Prompt 08's global page transitions:

- **Zero-Seam Single-Path Geometry**: Rather than stacking a `<div>` body above a separate `<svg>` curve (which produces subpixel seams at fractional DPR/zoom), the entire curtain and curved edge render as **one continuous SVG `<path>`** inside `viewBox="0 0 100 130"` (`preserveAspectRatio="none"`).
- **Consistent Path Topology**: `buildCurvedOverlayPath(depth, edge)` always emits `M L L Q Z` (bottom edge) or `M Q L L Z` (top edge for Prompt 08 upward entrances), driven by a lightweight numeric proxy `{ depth }` updated on GSAP ticks with zero per-frame string parsing.
- **Viewport-Locked Shell**: Outer `.curved-overlay-shell` uses `height: 100vh; height: 100dvh; overflow: hidden;` with `1px` edge overscan (`left: -1px; width: calc(100% + 2px)`), guaranteeing zero horizontal overflow, zero address-bar gaps, and lag-free adaptation during dynamic window resizes or orientation changes.
- **Transient `will-change`**: `will-change: transform` applies strictly while `[data-animating="true"]` is mounted and vanishes cleanly on unmount.

---

## 5. State Machine, Session Rules & Direct Route Entry

### Predictable State Machine

`idle` -> `initializing` -> `greetings` -> `exiting` -> `completed` | `skipped` | `failed`

- **Single-Instance & Strict Mode Safety**: `sessionStorage` (`sumit-portfolio:preloader:v1`) is written **only upon reaching a terminal state** (`completed`, `skipped`, or `failed`), never before playback starts. React Strict Mode's simulated mount/unmount/remount kills timeline #1, releases its lock cleanly, and plays ONE clean timeline on mount #2 without prematurely skipping.
- **Pre-Hydration Boot Guard**: `getPreloaderBootScript()` injects a tiny fail-open `<script>` into `RootLayout`'s `<head>`. On a first eligible visit, it sets `data-preloader-boot="pending"` synchronously before first paint (`html[data-preloader-boot="pending"]::before` paints solid `#1C1D20`), eliminating both white flash and un-preloaded page flash. On refresh, repeat visit, or reduced motion, it exits immediately with zero overlay flash. If JS is disabled, it never runs; if hydration stalls, a `3.5s` inline timeout removes it automatically.
- **Blocked Storage Fallback**: All `sessionStorage` calls are wrapped in `try/catch`. When storage is blocked, `inMemoryPlayed` prevents replays across SPA route navigations without throwing runtime errors.
- **Direct Page Entry**: Works on `/`, `/about`, `/work`, `/work/[slug]`, `/contact`, `/experience`, `/services`, and `/resume`. Never redirects to `/`; preserves query strings, `#hash` anchors (scrolling smoothly to the hash target once the scroll lock releases), and browser history.

---

## 6. Scroll Locking & Page Entrance Handoff

- **Scoped Token Lock**: Acquires `lockScroll("preloader")` during active playback and releases strictly `unlockScroll("preloader")` on completion, skip, failure, reduced-motion switch, route interruption, or unmount — never clobbering unrelated scroll locks.
- **Page Entrance Handoff API**: Future Prompt 07+ hero and page entrance choreography can coordinate cleanly via either:
  ```tsx
  // Hook subscription (fires immediately if already complete, or right on handoff)
  const { isComplete, onPreloaderComplete } = usePreloader();

  useEffect(() => {
    return onPreloaderComplete(() => {
      // Begin staggered hero entrance: nav -> portrait -> designation -> marquee -> location
    });
  }, [onPreloaderComplete]);

  // Or read reactive readiness directly from AnimationProvider
  const { preloaderState, isPreloaderComplete } = useAnimationContext();
  ```

---

## 7. Accessibility, Fail-Safe & Verification Results

- **Reduced Motion**: `prefers-reduced-motion: reduce` skips the multilingual sequence and curved spatial movement immediately (verified `State: skipped`, `Runs: 0`, `Locks: 0`). Mid-playback switches to reduced motion immediately call `skipPreloader()`.
- **Screen-Reader Discipline**: Cycling greetings and decorative bullets carry `aria-hidden="true"` so assistive tech is never spammed with 10 rapid multilingual changes; a single static `sr-only` label (`"Welcome to Sumit Thakur's portfolio"`) identifies the region cleanly.
- **Keyboard & Focus Safety**: While active, background content receives native `inert` so Tab never leaks behind the overlay. Pressing `Tab` reveals the high-contrast `"Skip intro"` pill (`#455CE9` focus ring), and pressing `Escape` immediately dismisses the overlay and restores focus cleanly.
- **Bounded Fail-Safe**: Both the inline boot guard (`3500ms`) and `PreloaderProvider` (`4800ms`) enforce bounded fail-open dismissal; timeline errors trigger `failPreloader()` and reveal content immediately.
- **Live Browser Verification Summary**:
  - Verified across 10 viewports (`320×568`, `375×812`, `390×844`, `430×932`, `844×390` landscape, `768×1024`, `1024×768`, `1440×900`, `1920×1080`, `2560×1440`) + live mid-playback resize (`1440×900` -> `390×844`): **0 horizontal overflow**, **0 seams**, **0 stuck locks (`Locks: 0`)**, **0 hydration warnings**, **0 console errors**.
  - Verified fresh load, direct entry (`/work?category=saas`, `/work?category=saas#main-content`, `/contact`), reload suppression, internal nav, browser Back/Forward, Slow 3G network resilience, reduced-motion skip, keyboard `Tab` + `Escape` dismissal, mid-sequence interruption, and all Section 21 `/design-system` dev controls.
  - **Lighthouse (Desktop & Mobile on `/`)**: **100 Accessibility**, **100 Best Practices**, **100 SEO**, **100 Agentic Browsing** (`LCP: 525ms`, `CLS: 0.00`).
- **Known Limitations**:
  - In Next.js dev mode only, the dev-only Next.js DevTools floating badge (`N`) sits outside `AppProviders` and intercepts `Tab` #1 (in production builds without the dev badge, `Tab` #1 lands directly on `"Skip intro"`).
  - Blocked `sessionStorage` degrades cleanly to an in-memory SPA flag (preventing replay across client navigations, though a hard full-page reload in a storage-blocked browser cannot recall prior state across document lifetimes).
  - `CurvedOverlay` uses system Devanagari, Gurmukhi, and Japanese fallback stacks rather than shipping multi-megabyte webfont subsets; exact glyph rendering depends on the visitor's OS font availability.
