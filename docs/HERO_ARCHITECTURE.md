# Hero Technical Architecture (Prompts 11–12)

This document describes the modular component structure, centralized configuration, z-index layer stack, GSAP entrance/scroll choreography, seamless marquee integration, preloader handoff, and portrait asset contract for the Homepage Hero (`/`).

---

## 1. Module Inventory

| Module                     | Path                                                                                         | Responsibility                                                                                                                                                                                                                                                              |
| -------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Typed Config**           | `src/config/homepage.ts`                                                                     | Centralized `homepageHeroConfig` sourcing identity from `siteConfig`, portrait asset slot & crop positions, marquee speeds/velocity clamp, navigation appearance (`"grey-hero"`), and animation flags.                                                                      |
| **Motion Constants**       | `src/lib/animations/hero.ts` & `marquee.ts`                                                  | `HERO_MOTION_CONFIG` (stage timings, upward scroll-out parallax presets `none`/`subtle`/`standard`/`cinematic`, `1800ms` fail-safe ceiling), `HERO_LAYER_TOKENS`, and seamless marquee math/damping utilities.                                                              |
| **GSAP Timelines**         | `src/lib/animations/heroTimeline.ts`                                                         | `prepareHeroInitialState`, `settleHeroImmediately`, `createHeroEntranceTimeline` (coordinated ~`1.15s` timeline), and `createHeroScrollParallax` (`gsap.matchMedia()` upward `-7.5%` desktop / `-4%` tablet portrait drift + typography & meta scroll-out).                 |
| **Lifecycle & Loop Hooks** | `src/hooks/{useHeroAnimation,useHeroVisibility,useMarqueeMeasurement,useMarqueeVelocity}.ts` | Coordinates `usePreloaderContext()`, `usePageTransition()`, `useAnimationContext()`, `IntersectionObserver` + `visibilitychange` offscreen pause, `ResizeObserver` + font-ready dynamic clone calculation, and damped scroll-velocity scaling.                              |
| **Hero & Marquee Styles**  | `src/styles/hero.css`, `src/styles/marquee.css`                                              | Studio cyclorama backdrop, bottom-bleed portrait vessel preventing scroll-out edge gaps, monumental display typography (`clamp(7.25rem, 17.5vw, 22.5rem)` desktop / `clamp(4.5rem, 20vw, 8.25rem)` mobile), and unlayered `@media (max-height: 30rem)` landscape overrides. |
| **Components**             | `src/components/home/`                                                                       | `HomeHero`, `HeroEntrance`, `HeroBackground`, `HeroPortrait` (with `onError` image load fallback), `HeroTypographyLayer`, `HeroNameMarquee`, `HeroMotionControl`, `HeroDesignation`, `HeroLocation`, `HeroArrow`, `HeroContentTransition`, plus Section 30 playground.      |

---

## 2. Deterministic Layering Architecture (Design System Z-Index Tokens)

| Layer        | Token              | Value       | Element                                                                                                               |
| ------------ | ------------------ | ----------- | --------------------------------------------------------------------------------------------------------------------- |
| **Layer 01** | `--z-base`         | `0`         | `HeroBackground` (studio-calibrated Neutral Grey `#999D9E` cyclorama)                                                 |
| **Layer 03** | `--z-decorative`   | `10`        | `HeroPortrait` (centered vertical portrait vessel with isolated scroll, entrance, and pointer transform wrappers)     |
| **Layer 04** | `--z-preview`      | `20`        | `HeroNameMarquee` (single authoritative `Marquee` instance across all viewports)                                      |
| **Layer 05** | `--z-sticky`       | `30`        | `HeroLocation` (left pill hanger / mobile compact badge), `HeroDesignation` + `HeroArrow`, and WCAG Pause/Play button |
| **Layer 06** | `--z-header`       | `40`        | Persistent `DesktopHeader` / `MobileHeader` (`GlobalNavigation`)                                                      |
| **Layer 07** | `--z-floating-nav` | `50` / `72` | `FloatingMenuButton`, `CustomCursor` (`60`), `NavigationOverlay` (`70`), `Transition` (`90`), `Preloader` (`100`)     |

---

## 3. Entrance Choreography, Preloader Handoff & Strict Mode Safety

1. **No CSS-Hidden SSR Content**: Server-rendered HTML never applies `opacity: 0` via CSS, ensuring complete readability and SEO crawlability if JavaScript fails or is disabled.
2. **Preloader Synchronization**:
   - On first visit while `Preloader` covers the viewport (`z-index: 100`), `useHeroAnimation` prepares initial entrance offsets cleanly behind the curtain.
   - As `PreloaderProvider` enters `"exiting"` (or immediately when skipped/completed on returning visits and SPA navigations), `createHeroEntranceTimeline` runs a single overlapping ~`1.2s` choreography (portrait lift -> diagonal arrow -> masked designation lines -> location hanger glide -> foreground marquee rise -> marquee drift activation).
3. **React 19 Strict Mode & SPA Return Resilience**:
   - `hasPlayedEntranceRef` is only committed inside `finish()` after completion; cleanup on interrupted mounts/Strict Mode double-invoke restores visible resting state (`settleHeroImmediately`) so returning to `/` via browser `Back`/`Forward` or clicking `© Code by Sumit` never stalls at `data-hero-ready="false"`.
   - A `1800ms` fail-safe timer guarantees hero layers always settle cleanly.
4. **Separate Transform Wrappers (Zero GSAP Conflicts)**:
   - `HeroPortrait` isolates ScrollTrigger vertical drift (`[data-hero-portrait-scroll]`), GSAP entrance settle (`[data-hero-portrait-entrance]`), and subtle `5px` desktop `PointerParallax` (`intensity="subtle"`, disabled automatically on touch & reduced motion) onto three distinct nested DOM nodes.

---

## 4. Semantic SEO, Accessibility & Reduced Motion

- **Single Semantic `<h1>`**: `HomeHero` renders `<h1 className="sr-only">Sumit Thakur — Software Engineer & Creative Developer</h1>`. The repeating visual `HeroNameMarquee` is marked `aria-hidden="true"` and its decorative clone is `inert`, guaranteeing zero duplicated screen-reader announcements.
- **WCAG 2.1 SC 2.2.2 Motion Control**: A single `44×44px` `button` (`aria-pressed`, `aria-label="Pause name marquee"` / `"Resume name marquee"`) pauses or resumes continuous hero marquee drift cleanly via pointer or keyboard.
- **Reduced Motion**: Automatically disables continuous marquee drift (displaying static centered `Sumit Thakur`), omits the pause button, disables portrait scroll/pointer parallax, and settles the hero immediately with zero motion delay.

---

## 5. Portrait Drop-In Contract (Zero-Fabrication Architecture)

Currently `homepageHeroConfig.portrait.src` is `null` because Sumit Thakur's photograph has not yet been uploaded to `public/images/portraits/`.

- **Development**: Renders the clearly labeled monochromatic architectural studio vessel (`data-portrait-placeholder="development"`) displaying the exact file path (`public/images/portraits/hero-portrait.webp`) and crop spec.
- **Production Fallback**: Omits developer text labels if still awaiting photography, keeping the clean monochromatic architectural studio frame intact.
- **Activation**: Drop the verified optimized portrait at `public/images/portraits/hero-portrait.webp` (or `.avif`) and update `portrait.src` in `src/config/homepage.ts`; `HeroPortrait` immediately renders `<Image fill priority quality={90} sizes="..." />` as the homepage LCP element.

---

## 6. Verified Test & Telemetry Summary (Prompts 11–13 — Complete Hero Phase)

- **Viewports Verified**: All 13 viewport configurations (`320×700`, `375×812`, `390×844`, `430×932`, `844×390`, `768×1024`, `1024×768`, `1280×800`, `1440×720`, `1440×900`, `1440×900 @ 2x`, `1920×1080`, `2560×1440`) plus live dynamic resize, touch emulation, and live reduced-motion toggling without reload — **0px horizontal overflow, 0 blank marquee gaps, 0 portrait bottom gaps, crisp Retina 3D wireframe globe, 0 console/hydration/WAI-ARIA warnings**.
- **Prompt 13 Unified Coordination & Section 31 Playground (`/design-system#hero-details-playground`)**: Verified single `"Pause hero motion"` button pauses both marquee (`[data-marquee-paused="true"]`) and 3D globe (`[data-globe-animating="false"]`) simultaneously, offscreen scrolling pauses both cleanly, Section 31 controls verify sizes (`68px`/`42px`/`26px`/`static`), direction (`Clockwise`/`Counter-CW`), speed/tilt sliders, and all 5 availability states (`available` `#36B37E`, `selective`, `collaboration`, `unavailable`, `hidden` rendering `null`).
- **Lighthouse (Desktop & Mobile Navigation)**: **100/100 Accessibility**, **100/100 Best Practices**, **100/100 SEO**, **100/100 Agentic Browsing** (`53/53 passed, 0 failed`, `CLS: 0`).
- **Core Web Vitals (Chrome Performance Trace on `/`)**: **LCP `294 ms`**, **INP `53 ms`**, **CLS `0.00`**.
- **Next Phase**: Complete Section 03 Personal Introduction (Prompt 14) and visual curved SVG route curtain (Prompt 08). See [MARQUEE_SYSTEM.md](./MARQUEE_SYSTEM.md) and [GLOBE_ANIMATION.md](./GLOBE_ANIMATION.md).
