# Design System — Production Reference

**Portfolio Owner:** Sumit Thakur  
**Source of Truth:** `src/styles/tokens.css`, `src/styles/typography.css`, `src/styles/layout.css`, `src/app/globals.css`, `src/app/layout.tsx`  
**Framework Bridge:** Tailwind CSS v4 (`@theme inline` in `src/app/globals.css`)

> Detailed historical design notes also exist in `docs/DESIGN_SYSTEM.md`. Where older docs differ (for example, font loading), this root reference reflects the actual repository implementation.

---

## 1. Visual Direction & Core Palette

Restrained editorial monochrome balanced with strategic Electric Blue accents. Alternating sections use `[data-surface]` attributes rather than a user theme switcher.

| Role                         | Name               | Hex                   | CSS Custom Property                              |
| ---------------------------- | ------------------ | --------------------- | ------------------------------------------------ |
| Primary Dark Surface         | Charcoal           | `#1C1D20`             | `--color-charcoal`                               |
| Deep Dark Surface            | Deep Black         | `#101113`             | `--color-deep-black`                             |
| Elevated Dark Surface        | Charcoal Elevated  | `#232529`             | `--color-charcoal-elevated`                      |
| Primary Light Surface        | Pure White         | `#FFFFFF`             | `--color-white`                                  |
| Alternating Light Surface    | Off White          | `#F1F1F1`             | `--color-off-white`                              |
| Hero Studio Backdrop         | Neutral Grey       | `#999D9E`             | `--color-neutral-grey`                           |
| Primary Accent               | Electric Blue      | `#455CE9`             | `--color-electric-blue`                          |
| Accent Hover                 | Deep Electric Blue | `#334BD3`             | `--color-electric-blue-hover`                    |
| Accessible Dark Accent Text  | Soft Blue          | `#8496FF`             | `--color-accent-text-dark`                       |
| Accessible Light Accent Text | Deep Blue          | `#334BD3`             | `--color-accent-text-light`                      |
| Muted Text (Light BG)        | Dark Neutral       | `#66686B`             | `--color-muted-dark-text`                        |
| Muted Text (Dark BG)         | Light Neutral      | `#B5B7BA`             | `--color-muted-light-text`                       |
| Hairline Border (Light BG)   | Light Border       | `#D8D8D8`             | `--color-border-light-raw`                       |
| Hairline Border (Dark BG)    | Dark Border        | `#38393C`             | `--color-border-dark-raw`                        |
| Success (Light / Dark)       | Accessible Green   | `#146C33` / `#4ADE80` | `--color-success-light` / `--color-success-dark` |
| Error (Light / Dark)         | Accessible Red     | `#B91C1C` / `#F87171` | `--color-error-light` / `--color-error-dark`     |

### Contextual Surfaces (`[data-surface]`)

- `dark`: Charcoal `#1C1D20` ground, `#FFFFFF` text, `#B5B7BA` secondary, `#8496FF` accent text.
- `deep-dark`: Deep Black `#101113` ground, `#FFFFFF` text, `#B5B7BA` secondary, `#8496FF` accent text.
- `light`: Pure White `#FFFFFF` ground, `#1C1D20` text, `#66686B` secondary, `#334BD3` accent text.
- `off-white`: Off White `#F1F1F1` ground, `#1C1D20` text, `#66686B` secondary, `#334BD3` accent text.
- `neutral`: Neutral Grey `#999D9E` hero ground, `#1C1D20` text (>= 6.2:1 contrast), `#2B2D31` muted text, `#101113` accent text.
- `@media (forced-colors: active)`: Maps ink, surface, border, and link tokens cleanly to CSS system colors (`Canvas`, `CanvasText`, `LinkText`) for Windows High Contrast support.

---

## 2. Typography

- **Primary Typeface:** **DM Sans** loaded locally via `next/font/local` from `src/app/fonts/dm-sans-latin.woff2` (`weight: "100 1000"`, `variable: "--font-dm-sans"`, `display: "swap"`). Licensed under SIL Open Font License (`src/app/fonts/OFL-DM-Sans.txt`). Zero external font CDN requests at runtime.
- **Weight Restraint:** `400` (body & editorial statements), `450` (display headings, buttons, nav links), `500` (eyebrows, compact subheadings).
- **Fluid Scale (`src/styles/tokens.css` & `src/styles/typography.css`):**

| Class                                            | Token / Range                         | Weight / Line Height |
| ------------------------------------------------ | ------------------------------------- | -------------------- |
| `.type-cinematic` / `.type-display-xl`           | `clamp(3rem, 9.5vw, 10.5rem)`         | `450` / `1.02`       |
| `.type-hero-marquee`                             | `clamp(4.75rem, 16vw, 19rem)`         | `450` / `0.94`       |
| `.type-page-title` / `.type-display-lg`          | `clamp(2.5rem, 7.6vw, 8.5rem)`        | `450` / `1.02`       |
| `.type-section-heading` / `.type-display-md`     | `clamp(2rem, 4.8vw, 5.25rem)`         | `450` / `1.08`       |
| `.type-editorial-statement` / `.type-heading-lg` | `clamp(1.5rem, 3.2vw, 3.5rem)`        | `400` / `1.26`       |
| `.type-project-title`                            | `clamp(1.625rem, 3.8vw, 4.25rem)`     | `450` / `1.06`       |
| `.type-heading-md`                               | `clamp(1.25rem, 1.8vw, 1.75rem)`      | `450` / `1.22`       |
| `.type-heading-sm`                               | `clamp(1.0625rem, 1.25vw, 1.25rem)`   | `500` / `1.3`        |
| `.type-body-lg`                                  | `clamp(1.125rem, 1.45vw, 1.4375rem)`  | `400` / `1.56`       |
| `.type-body` / `.type-body-md`                   | `clamp(1rem, 1.05vw, 1.125rem)`       | `400` / `1.62`       |
| `.type-body-sm`                                  | `0.875rem`                            | `400` / `1.55`       |
| `.type-nav`                                      | `clamp(0.9375rem, 1vw, 1.0625rem)`    | `450` / `1.2`        |
| `.type-meta` / `.type-eyebrow`                   | `0.75rem` uppercase, `0.1em` tracking | `500` / `1.35`       |
| `.type-form-label`                               | `clamp(1.0625rem, 1.35vw, 1.375rem)`  | `450` / `1.35`       |
| `.type-button`                                   | `clamp(0.9375rem, 1vw, 1.0625rem)`    | `450` / `1.1`        |
| `.type-caption`                                  | `0.8125rem`                           | `400` / `1.45`       |

All typography utility classes live inside `@layer components` so Tailwind utility overrides work predictably.

---

## 3. Spacing, Containers & Grid

- **Spacing Scale:** `--space-2xs` (`0.25rem`), `--space-xs` (`0.5rem`), `--space-sm` (`0.75rem`), `--space-md` (`1.25rem`), `--space-lg` (`2rem`), `--space-xl` (`3rem`), `--space-2xl` (`4.5rem`), `--space-3xl` (`7rem`), `--space-4xl` (`10rem`).
- **Section Vertical Padding:** `--section-padding-sm` (`clamp(3.5rem, 6vw, 6rem)`), `-md` (`clamp(4.5rem, 8.5vw, 8.5rem)`), `-lg` (`clamp(5.25rem, 10.5vw, 10.5rem)`), `-xl` (`clamp(6.25rem, 12vw, 12rem)`).
- **Container Gutters:** `20–24px` mobile -> `32–48px` tablet (`>= 48rem`) -> `64–100px` desktop (`>= 64rem`) -> `100–140px` wide desktop (`>= 100rem`), respecting `env(safe-area-inset-*)`.
- **Max Inner Widths:** `--container-width` (`90rem`), `--content-width` (`76rem`), `--editorial-width` (`48rem`), `--container-wide` (`100rem`). `.about-container` uses `84rem` plus container padding.
- **Responsive Grid:** `.editorial-grid` uses `4` columns mobile -> `8` columns (`>= 48rem`) -> `12` columns (`>= 64rem`).
- **Minimum Touch Targets:** `--touch-target-min` (`2.75rem` / `44px`) and `--touch-target-compact` (`2.25rem` / `36px`).

---

## 4. Z-Index Ladder & Motion Tokens

| Layer                                | Variable                         | Value |
| ------------------------------------ | -------------------------------- | ----- |
| Base                                 | `--z-base` / `--z-content`       | `0`   |
| Decorative                           | `--z-decorative`                 | `10`  |
| Hover Previews                       | `--z-preview`                    | `20`  |
| Sticky Elements                      | `--z-sticky`                     | `30`  |
| Desktop / Mobile Header              | `--z-header`                     | `40`  |
| Floating Menu Anchor                 | `--z-floating-nav`               | `50`  |
| Custom Cursor                        | `--z-cursor`                     | `60`  |
| Curved Nav Drawer                    | `--z-nav-overlay` / `--z-drawer` | `70`  |
| Modals / Command Palette / Skip Link | `--z-modal`                      | `80`  |
| Route Transition Curtain             | `--z-transition`                 | `90`  |
| Preloader Overlay                    | `--z-preloader`                  | `100` |

Focus outlines use `2px solid var(--color-accent)` with `3px` offset (`:focus-visible`). Motion curves and durations are synchronized between `src/styles/tokens.css` and `src/lib/animations/config.ts` (see [MOTION-SYSTEM.md](./MOTION-SYSTEM.md)).

---

## 5. Key UI & Layout Primitives

- **Layout:** `src/components/layout/` (`Container`, `Section`, `EditorialGrid`, `GridColumn`, `FullBleed`, `Stack`, `Inline`)
- **Shared Interactive & Feedback:** `src/components/shared/CircularMagneticButton.tsx`, `src/components/interactions/` (`Magnetic`, `CustomCursor`, `CursorTarget`, `PointerParallax`, `CommandPalette`, `ToastViewport`, `MotionPreference`)
- **Icons:** `src/components/ui/Icons.tsx` (Lucide icons with uniform `ICON_STROKE_WIDTH` plus custom geometric marks such as the globe and menu icon)
- **Media:** `src/components/projects/media/` (`MediaReveal`, `ParallaxMedia`, `ProjectLightbox`) and `src/components/effects/` (`DistortionImage` WebGL shader with `<Image>` fallback)
- **Development Specimen:** `src/app/design-system/page.tsx` (accessible strictly when `NODE_ENV === "development"`; blocked with HTTP `404` in production via both `src/proxy.ts` and `notFound()`).
