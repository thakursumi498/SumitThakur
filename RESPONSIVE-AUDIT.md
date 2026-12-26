# Responsive Design System & Cross-Device Audit (Phase 9.3)

This document records the responsive architecture, centralized design tokens, breakpoint strategy, route-specific device adaptations, touch/input policies, verified 13-width viewport matrix, honest browser/hardware testing status, and guidelines for future components across **Sumit Thakur's Portfolio**.

---

## 1. Responsive Design Tokens & Breakpoint Strategy

All core responsive tokens are centralized in [`src/styles/tokens.css`](src/styles/tokens.css) and consumed across [`src/styles/layout.css`](src/styles/layout.css) and route stylesheets:

| Token                                                          | Value                                                                                                                         | Purpose                                                                                                                        |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `--container-padding`                                          | `clamp(1.25rem, 1.1rem + 0.8vw, 1.5rem)` -> `2–3rem` (`>= 48rem`) -> `4–6.25rem` (`>= 64rem`) -> `6.25–8.75rem` (`>= 100rem`) | Progressive horizontal breathing room across phones, tablets, laptops, and ultra-wide monitors                                 |
| `--container-width` / `--container-wide` / `--editorial-width` | `90rem` / `100rem` / `48rem`                                                                                                  | Keeps long-form editorial copy (`<= 75ch`), forms (`max-width: 52rem`), and ultra-wide grids balanced at `1920px` and `2560px` |
| `--grid-gutter`                                                | `clamp(1rem, 2vw, 2rem)`                                                                                                      | Unified fluid column gutter                                                                                                    |
| `--touch-target-min` / `--touch-target-compact`                | `2.75rem` (`44px`) / `2.25rem` (`36px`)                                                                                       | Minimum actionable hit area on coarse-pointer / touch devices                                                                  |
| `--safe-top`, `--safe-right`, `--safe-bottom`, `--safe-left`   | `env(safe-area-inset-*, 0px)`                                                                                                 | Asymmetric notch, Dynamic Island, and home-indicator protection (`viewportFit: "cover"` in `src/app/layout.tsx`)               |
| Fluid Typography (`--text-*`)                                  | `clamp()` scales across all 14 editorial roles                                                                                | Natural wrapping without illegible shrinkage; never disables browser pinch-to-zoom                                             |

### Layout-Driven Breakpoints

Breakpoints follow real structural layout transitions rather than device marketing names:

- **Narrow Phone (`< 26.25rem` / `< 420px`)**: Single-column stacked controls, compact single-line footer pills, vertical non-overlapping draggable playground cards, and single-row scrollable Work filters.
- **Standard Phone (`< 40rem` / `< 640px`)**: Mobile bottom-sheet Command Palette, single-column contact fields, stacked cards, and full-width mobile navigation drawer.
- **Tablet Portrait (`48rem`–`63.99rem` / `768px`–`1023px`)**: Balanced 2-column About intro + portrait split (`0.44fr / 0.56fr`), 2-column `LOCATION`/`FOCUS` identity metadata, 2-column Work/Playground cards, and tablet-proportioned hero portrait without forcing narrow desktop choreography.
- **Laptop & Desktop (`64rem`–`99.99rem` / `1024px`–`1599px`)**: Full desktop header navigation, 3-zone Hero framing, 65/35 Contact form + sticky details panel, pinned desktop Horizontal Showcase (only when `(hover: hover) and (pointer: fine)`), and 2-column Playground grid.
- **Ultra-Wide Desktop (`>= 100rem` / `1600px`–`2560px+`)**: Expanded portrait scale, container-aligned Hero motion controls, bounded `52rem` Contact form, and `64rem` single-group Resume Technical Scope cap.
- **Short Landscape Height (`max-height: 31.25rem` / `<= 500px`)**: Dedicated compact height rules for Hero, Mobile Navigation Drawer, and Command Palette so `844×390` and `667×375` landscape phones never clip primary controls or links.

---

## 2. Touch, Pointer, Input & Viewport Policies

1. **Capability-Based Pointer Detection (Never Width-Only)**:
   - [`CursorProvider.tsx`](src/components/interactions/CursorProvider.tsx) and [`Magnetic.tsx`](src/components/interactions/Magnetic.tsx) gate strictly on `capabilities.hasFinePointer && capabilities.canHover && !isReducedMotion` (plus live touch suppression on hybrid touchscreens).
   - Touch devices never display a decorative custom cursor or shift tap targets away from fingers.
2. **Minimum 44px Coarse-Pointer Touch Targets**:
   - Upgraded secondary triggers, dismiss buttons, segmented toggles, filter pills, search clear buttons, footer links, resume controls, playground buttons/swatches, and Command Palette close/option rows to `>= 2.75rem` (`44px`) under `@media (pointer: coarse)` or mobile viewports.
3. **Zero iOS Safari Focus Zoom (`>= 16px` Inputs)**:
   - Verified every `<input>`, `<textarea>`, and `<select>` across Contact (`.ct-input`, `.ct-textarea`), Command Palette (`.mi-cmd-input`), Skills (`.sk-search-input`), FAQ (`.faq-search-input`), and Ecosystem (`.eco-finder-input`, `.eco-select`) renders at `>= 1rem` (`16px`) without disabling pinch-to-zoom.
   - Added `scroll-margin-top: 5.5rem` to `.ct-field-row` so on-screen keyboards never hide focused contact inputs.
4. **No Global `overflow-x: hidden` Concealment**:
   - Neither `html` nor `body` sets `overflow-x: hidden`. Every overflow root cause (such as Playground Experiment 03 sliders/swatches at `320px`) was fixed directly at the component level, while intentional horizontal scroll strips (Work mobile filters, Resume sticky section pills, mobile Horizontal Showcase) use bounded `overflow-x: auto` with subtle right-edge fade cues.

---

## 3. Route-Specific Refinements Completed (16/16 Verified)

| Route / System                                                           | Issues Found in BEFORE Audit                                                                                                                                                                        | Implemented Refinements                                                                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Global Circular CTAs (`/contact`, `/work`, `/resume`, `/experience`)** | **C1 (Critical):** Circular button fill styles lived in route-split `introduction.css`, leaving `Send inquiry`, `Start a project`, `Contact me`, and `Get in touch` transparent on non-home routes. | Moved `.circular-magnetic-cta*` & `.circular-magnetic-fill` into global [`interactions.css`](src/styles/interactions.css). All 4 routes render crisp Electric Blue / Charcoal circles.                                                                                                                                                                                      |
| **Homepage Hero (`/`)**                                                  | **M2, P6:** Faint rectangular portrait mask seam at `768px–2560px`; Pause button floated marooned at far right on `2560px` and sat tight (`4–6px`) above marquee at `320×568`.                      | Softened 22% horizontal + top edge vignette mask in [`HeroPortrait.tsx`](src/components/home/HeroPortrait.tsx); aligned Pause inside `--container-wide` with higher vertical clearance (`-top-14 md:-top-16`) in [`HeroNameMarquee.tsx`](src/components/home/HeroNameMarquee.tsx); improved tall mobile & ultra-wide portrait heights in [`hero.css`](src/styles/hero.css). |
| **Mobile Navigation Drawer**                                             | **M4, P2:** 7th link (`Contact`) clipped at bottom in `844×390` landscape; active dot sat tight to left edge at `320px`.                                                                            | Added `@media (max-height: 31.25rem)` landscape drawer density rules and asymmetric left/right safe-area padding in [`navigation.css`](src/styles/navigation.css).                                                                                                                                                                                                          |
| **Command Palette (`Cmd+K` / `Quick jump`)**                             | **M5:** Floating top-padded box on narrow phones, `15.6px` input (`< 16px`), `32px` close button, clipped placeholder at `320px`.                                                                   | Added mobile bottom-sheet presentation (`< 40rem`), `1rem` (`16px`) search input, `44px` close button, `48px` mobile rows, coarse-pointer keyboard-hint hiding in [`microinteractions.css`](src/styles/microinteractions.css), and concise placeholder in [`CommandPaletteDialog.tsx`](src/components/interactions/CommandPaletteDialog.tsx).                               |
| **Work Archive (`/work`)**                                               | **M3:** Filter pills wrapped across 4 rows at `320×568`, pushing project cards below the fold.                                                                                                      | Added single-row horizontal scroll strip with right-edge fade cue and `44px` pills on `< 36rem` in [`project-filters.css`](src/styles/project-filters.css), pulling `StaffSphere` cleanly above the fold.                                                                                                                                                                   |
| **Project Case Studies (`/work/[slug]`)**                                | Passed across `320px–2560px`; desktop/mobile device mockups, lightbox, galleries, and Prev/Next nav verified cleanly.                                                                               | Preserved clean responsive scaling and verified `375px`, `430px`, `600px`, `1280px`, `1440px`, `1920px`, `2560px`.                                                                                                                                                                                                                                                          |
| **About (`/about`)**                                                     | **M1:** Single-column layout persisted through `768–895px`, creating an oversized `700×900px` portrait on tablet portrait.                                                                          | Activated balanced 2-column intro + portrait split (`0.44fr / 0.56fr`) and 2-column identity metadata at `48rem` (`768px`) in [`about.css`](src/styles/about.css).                                                                                                                                                                                                          |
| **Services (`/services`) & Skills (`/skills`)**                          | **P5 + iOS Zoom:** Wrapped multi-line link stretched `↗` arrow to far right at `320px`; search/select controls were `14–15.68px`.                                                                   | Fixed inline `↗` arrow placement in [`ServicesSections.tsx`](src/components/services/ServicesSections.tsx) and upgraded `.sk-search-input`, `.faq-search-input`, `.eco-finder-input`, and `.eco-select` to `1rem` (`16px`) + `44px` clear buttons.                                                                                                                          |
| **Contact (`/contact`)**                                                 | **C1, M5:** Missing `Send inquiry` circle; doubled input bottom border lines; clipped `organization` placeholder at `320px`; unbounded form width on `2560px`.                                      | Fixed C1 globally; removed doubled hairline border in [`contact.css`](src/styles/contact.css); added `max-width: 52rem` and `scroll-margin-top: 5.5rem`; shortened placeholder in [`contact.ts`](src/config/contact.ts).                                                                                                                                                    |
| **Resume (`/resume`)**                                                   | **C1, H3, P4:** Single skill domain left 50% empty right column on `768px–2560px`; sticky section nav lacked right-edge scroll fade; `36px` toggle/utility targets.                                 | Added `data-single-group="true"` full-width span (`max-width: 64rem`) in [`ResumeSkillsSection.tsx`](src/components/resume/ResumeSkillsSection.tsx) & [`resume.css`](src/styles/resume.css), mobile horizontal scroll fade cue, and `44px` coarse-pointer targets.                                                                                                          |
| **Playground (`/playground`)**                                           | **C2 (Critical), H1 (High), P1:** Exp 03 swatches overflowed horizontally at `320px`; Exp 05 draggable cards heavily overlapped at `320px`; `Personal Experiment` badge aligned right when wrapped. | Added strict `min-width: 0; max-width: 100%` containment & fluid sliders in [`playground.css`](src/styles/playground.css), non-overlapping stacked vertical slot calculation (`stageWidth < 360`) in [`DraggableComposition.tsx`](src/components/playground/DraggableComposition.tsx), left-aligned wrapped badge, and `44px` touch controls.                               |
| **Global Footer & 404**                                                  | **H2, P3:** `"Download Draft CV \| PDF · 6.4 KB"` double-wrapped at `320px`; 404 heading sat tight beneath top bar at `320px`.                                                                      | Added compact single-line `<= 24rem` pill sizing and `44px` coarse targets in [`footer.css`](src/styles/footer.css); added `pt-[clamp(6.75rem,13vw,10rem)]` and `min-h-11` CTAs in [`not-found.tsx`](src/app/not-found.tsx).                                                                                                                                                |

---

## 4. Responsive Animation & WebGL Strategy

- **Desktop (Fine Pointer + Hover)**: Full Lenis smooth scrolling, GSAP ScrollTrigger choreography, pinned Horizontal Showcase, magnetic pull, contextual cursor, viewport-gated Three.js `ST` sculpture, and hover-gated GLSL project preview shader.
- **Tablet & Mobile (Touch / Simplified Profile)**: Native scrolling for Horizontal Showcase (zero scroll-jacking/pinning), lightweight opacity/transform reveals, disabled magnetic attraction & custom cursor, simplified mobile marquee speed, and conservative WebGL DPR caps + explicit user-click activation in Playground (`0 KB` WebGL on cold load across all mobile viewports).
- **Reduced Motion (`prefers-reduced-motion: reduce` & In-App Toggle)**: Verified live at `390×844` — static centered `"Sumit / Thakur"` hero typography (no marquee movement, pause control cleanly omitted), immediate content visibility, and zero WebGL animation loops.

---

## 5. Verified Responsive Test Matrix (13 Widths + Landscape + Reduced Motion)

All 13 representative widths plus landscape and reduced-motion states were tested live in isolated Chrome DevTools sessions (`resp-audit-before` and `resp-audit-after`) against production builds (`http://localhost:3002`) with visual screenshot inspection:

| Width × Height  | Orientation / Mode              | Routes Verified                                                                                  | Overflow | Visual Result                                           |
| --------------- | ------------------------------- | ------------------------------------------------------------------------------------------------ | -------- | ------------------------------------------------------- |
| `320 × 568 @2x` | Narrow Phone Portrait (Touch)   | All 11 routes + Nav + Command Palette                                                            | **0**    | **PASS** (C1, C2, H1, H2, M3, M5, P1–P6 verified fixed) |
| `360 × 800 @2x` | Android Phone Portrait (Touch)  | `/`, `/playground`, `/work`                                                                      | **0**    | **PASS**                                                |
| `375 × 812 @2x` | Compact iOS Portrait (Touch)    | `/`, `/work/staffsphere`                                                                         | **0**    | **PASS**                                                |
| `390 × 844 @2x` | Standard Phone Portrait (Touch) | `/`, `/contact`, Command Palette, Reduced Motion                                                 | **0**    | **PASS**                                                |
| `430 × 932 @2x` | Large Phone Portrait (Touch)    | `/`, `/work/staffsphere`                                                                         | **0**    | **PASS**                                                |
| `600 × 960`     | Small Tablet / Phablet (Touch)  | `/`, `/work/staffsphere`                                                                         | **0**    | **PASS**                                                |
| `768 × 1024`    | Tablet Portrait (Touch)         | `/`, `/work`, `/work/staffsphere`, `/about`, `/resume`, `/playground`                            | **0**    | **PASS** (M1 & H3 verified fixed)                       |
| `820 × 1180`    | Modern Tablet Portrait (Touch)  | `/work` footer, `/about`, `/contact`                                                             | **0**    | **PASS** (C1 & M1 verified fixed)                       |
| `844 × 390 @2x` | Phone Landscape (Touch)         | `/`, Nav Drawer, Command Palette, `/contact`                                                     | **0**    | **PASS** (M4 verified fixed)                            |
| `1024 × 768`    | Tablet Landscape (Touch)        | `/`, `/work`, `/about`, `/contact`, `/resume`, `/playground`                                     | **0**    | **PASS**                                                |
| `1280 × 800`    | Compact Laptop                  | `/`, `/work/staffsphere`                                                                         | **0**    | **PASS**                                                |
| `1440 × 900`    | Standard Desktop                | All primary routes                                                                               | **0**    | **PASS**                                                |
| `1920 × 1080`   | Full HD Desktop                 | `/`, `/work`, `/work/staffsphere`, `/about`, `/experience`, `/contact`, `/resume`, `/playground` | **0**    | **PASS** (C1, H3, M2 verified fixed)                    |
| `2560 × 1440`   | Ultra-Wide Desktop              | `/`, `/work`, `/work/staffsphere`, `/about`, `/contact`, `/resume`, `/playground`                | **0**    | **PASS** (M2 & form width verified)                     |

**Post-Refinement Lighthouse Scores (`mode: navigation`):**

- Mobile `/`: **100 / 100 / 100 / 100** (Accessibility / Best Practices / SEO / Agentic Browsing — `57/57` passed, `0` console errors)
- Mobile `/contact`: **100 / 100 / 100 / 100** (`56/56` passed, `0` console errors)
- Desktop `/contact`: **100 / 100 / 100 / 100** (`57/57` passed, `0` console errors)
- Desktop `/playground`: **100 / 100 / 100 / 100** (`58/58` passed, `0` console errors)

---

## 6. Actual Browser & Physical Device Testing Status (Honest Disclosure)

| Environment                                                                            | Status                                   | Notes                                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Chrome `159` Desktop + Chrome DevTools Mobile/Tablet Emulation (macOS)**             | **Tested Live**                          | Full 13-width matrix, touch capability flags, landscape orientation (`844×390`, `1024×768`), reduced-motion emulation, Lighthouse Mobile & Desktop, and visual screenshot verification.                                                                                                                                                                  |
| **Physical iOS Safari (iPhone / iPad)**                                                | **Not tested on physical hardware here** | Engineered defensively (`100dvh`/`100svh`, `viewportFit: "cover"`, `env(safe-area-inset-*)`, `>= 16px` inputs to prevent auto-zoom, `-webkit-overflow-scrolling: touch`, `-webkit-mask-image`), but requires physical iOS verification after deployment for real software keyboard viewport shifts, rubber-band momentum, and PDF download tab behavior. |
| **Physical Android Chrome / Samsung Internet / Firefox for Android / In-App WebViews** | **Not tested on physical hardware here** | Requires post-deployment spot-checks on physical Android devices (especially virtual keyboard resize behavior on `/contact` and WebGL memory/context recovery).                                                                                                                                                                                          |

---

## 7. Automated Guardrails & Guidelines for Future Components

Automated structural guardrails live in [`tests/responsive.test.ts`](tests/responsive.test.ts) (`npm run test:projects`). When building future pages or components:

1. Reuse `--container-padding`, `--touch-target-min`, and asymmetric `--safe-left`/`--safe-right` container tokens instead of arbitrary pixel media queries.
2. Keep every `<input>`, `<textarea>`, and `<select>` at `>= 1rem` (`16px`) and never disable pinch-to-zoom.
3. Gate pointer-only interactions (`hover`, magnetic pull, custom cursor, desktop ScrollTrigger pinning) on `(hover: hover) and (pointer: fine)` rather than viewport width alone.
4. Keep global shared UI styles (like `.circular-magnetic-cta*`) in global stylesheets so route-split CSS never drops them on secondary pages.
5. Never conceal horizontal overflow with `html, body { overflow-x: hidden; }` — fix flex/grid `min-width: 0` containment directly on offending components.
