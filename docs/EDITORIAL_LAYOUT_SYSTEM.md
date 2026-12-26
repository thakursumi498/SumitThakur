# Editorial Layout System (`docs/EDITORIAL_LAYOUT_SYSTEM.md`)

> Prompt 22 of 50 — Asymmetric 12-Column Editorial Grid, 6 Chapter Variants, Typography & Polarity Shifts

---

## 1. Visual Identity & Colour Polarity

The biography system inherits the established Dennis Snellenberg–inspired design tokens from `src/styles/tokens.css` and dedicated styling in [`src/styles/biography.css`](../src/styles/biography.css):

| Token / Role               | Hex                                  | Usage                                                                                            |
| -------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Primary Canvas             | `#FFFFFF`                            | Default biography background & editorial reading surface                                         |
| Primary Ink                | `#1C1D20`                            | Chapter headings, body copy, active dark accents                                                 |
| Muted Editorial Ink        | `#66686B`                            | Eyebrows, captions, reading time, inactive nav links (**5.55:1 AA** on `#FFFFFF`)                |
| Dark Statement Canvas      | `#1C1D20`                            | Full-bleed optional `EditorialStatementSection` band                                             |
| Dark Statement Muted Start | `#A4A7AD`                            | Scroll-emphasis start state on `#1C1D20` (**7.1:1 AAA**)                                         |
| Dark Statement Active End  | `#FFFFFF`                            | Scroll-emphasis illuminated state on `#1C1D20` (**16.9:1 AAA**)                                  |
| Electric Blue Accent       | `#455CE9`                            | Active chapter number/dot, `1.5px` reading progress track, subtle interactive focus/link accents |
| Hairline Divider           | `#D8D8D8` (light) / `#38393C` (dark) | Thin `1px` editorial chapter separations (no boxed card borders)                                 |

---

## 2. 12-Column Asymmetric Editorial Grid

Inside `Container` (`max-width: 1440px` via `biographyConfig.layout.maxWidthPx`):

- **Desktop with Sticky Navigation (`>= 1024px` and `publishedChapters.length >= 3`)**:
  - `.bio-grid--with-nav`: 12-column grid with sticky navigation occupying columns `1–3` (`minmax(200px, 240px)` effective rail) and chapter stream occupying columns `4–12`, separated by generous editorial column gutters (`clamp(2rem, 4vw, 4.5rem)`).
- **Desktop without Navigation (`< 3` chapters) / Tablet (`< 1024px`)**:
  - `.bio-grid--single`: Centered/offset editorial flow keeping prose strictly capped at `65ch` (`--bio-text-measure`) while full-width imagery expands gracefully to the container edge.
- **Never stretch narrative paragraphs edge-to-edge** on ultra-wide screens (`1920px` / `2560px`).

---

## 3. Six Reusable Editorial Layout Variants (`A`–`F`)

Implemented across [`src/components/about/editorial/`](../src/components/about/editorial/) and composed by [`BiographyChapter.tsx`](../src/components/about/biography/BiographyChapter.tsx):

| Variant | `BiographyLayoutVariant` | Composition                                                                                                                                                      | Automatic Missing-Image Fallback                                                                    |
| ------- | ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **A**   | `text-led`               | Oversized chapter heading + `65ch` long-form paragraphs + optional inline blocks & related projects (`EditorialTextLayout`)                                      | Native text-only layout                                                                             |
| **B**   | `text-left-image-right`  | Asymmetric split: `55%` narrative column left, `45%` editorial photograph right (`EditorialSplitLayout`, `mediaSide="right"`)                                    | Auto-downgrades to `text-led`                                                                       |
| **C**   | `image-left-text-right`  | Asymmetric split: `45%` editorial photograph left, `55%` narrative column right (`EditorialSplitLayout`, `mediaSide="left"`)                                     | Auto-downgrades to `text-led`                                                                       |
| **D**   | `full-width-image`       | Chapter heading & opening prose followed by expansive `16:10` / `3:2` `EditorialFullWidthImage` spanning the full content stream                                 | Auto-downgrades to `text-led`                                                                       |
| **E**   | `statement`              | Editorial highlight chapter featuring oversized `BiographyStatement` typography on light `#FFFFFF` with WCAG-safe scroll line emphasis (`#66686B` → `#1C1D20`)   | Native typography layout                                                                            |
| **F**   | `image-pair`             | Asymmetric two-image editorial spread (`EditorialImagePair`, `60:40` or `65:35` desktop ratio with subtle vertical desktop offset; stacks cleanly below `768px`) | Downgrades to single image (`full-width-image`) if secondary missing, or `text-led` if both missing |

---

## 4. Editorial Typography Scale & Pacing

Defined via CSS custom properties in [`src/styles/biography.css`](../src/styles/biography.css):

- **Biography Section Heading (`H2`)**: `clamp(2.5rem, 5.4vw, 5.25rem)`, `line-height: 1.04`, `letter-spacing: -0.032em`.
- **Chapter Heading (`H3`)**: `clamp(1.85rem, 3.35vw, 3.35rem)`, `line-height: 1.1`, `letter-spacing: -0.026em`.
- **Body Paragraphs**: `clamp(1.0625rem, 1.15vw, 1.2rem)`, `line-height: 1.75`, `max-width: 65ch`, paragraph gap `1.35em`.
- **Oversized Personal Statement**: `clamp(1.75rem, 3.6vw, 3.6rem)`, `line-height: 1.16`, `letter-spacing: -0.025em`.
- **Chapter Number (`01`, `02`, …)**: `font-variant-numeric: tabular-nums`, `0.78rem`, `letter-spacing: 0.14em`.
- **Chapter Rhythm**: `padding-block: clamp(4.5rem, 8.5vh, 7.5rem)` with thin `1px` top hairlines between consecutive chapters.

---

## 5. Light → Dark → Light Statement Polarity Shift

[`EditorialStatementSection.tsx`](../src/components/about/editorial/EditorialStatementSection.tsx) provides a deliberate, full-bleed Charcoal (`#1C1D20`) architectural pause positioned cleanly **after** the light `.bio-grid` chapter stream and directly **above** `BiographyConclusion`.

Why this structural placement matters:

1. Preserves **strictly one** `<nav aria-label="Biography chapters">` sidebar with one continuous `0% → 100%` progress track across the entire light chapter stream.
2. Prevents dark/light ink collisions between sticky navigation items and full-bleed Charcoal backgrounds.
3. Carries `data-header-theme="dark"` so the existing contextual global navigation automatically maintains crisp contrast when passing over the dark band.
4. Returns cleanly to `#FFFFFF` for `BiographyConclusion` (`Explore my work → /work`).
