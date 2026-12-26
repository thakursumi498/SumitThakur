# Work Page Design Specification (Prompt 16)

This document records the visual direction, typographic scale, filter/view controls, and responsive behavior of the dedicated Work archive page (`/work`), inspired primarily by `https://dennissnellenberg.com/work`.

---

## 1. Page Composition & Visual Identity

- **Surface & Navigation**: Pure White (`#FFFFFF`) canvas with Charcoal (`#1C1D20`) global navigation (`ROUTE_NAVIGATION_APPEARANCE["/work"] = "light"`), active dot beneath `Work`, accessible muted charcoal (`#66686B`, `5.55:1`) metadata/eyebrows, hairline `#D8D8D8` dividers, and surgical Electric Blue (`#455CE9`) interactive hover fills, `"View"` cursor, and `:focus-visible` states.
- **Information Architecture**:
  1. Minimal global header navigation (`© Code by Sumit` | `Work •`, `About`, `Contact`)
  2. Generous editorial Work Hero (`<h1>`: _"Creating digital experiences that matter."_, editable draft copy in `src/config/work.ts`)
  3. Shared horizontal Toolbar: Pill category filters left (`All ⁶`, `Full-Stack ³`, `AI & Automation ²`, `Web Development ³`, `Digital Products ⁴`) + Circular List/Grid switcher right (`>= 768px`)
  4. Unified Project Archive supporting full **List View** (desktop default) and **2-Column Editorial Grid View** (`4:3` matte frames)
  5. Restrained archive closing band (`Next Step` -> `Start a conversation ↗` linking to `/contact`) above the preserved global footer scaffold

---

## 2. Typography & Spacing Calibration

- **Heading (`<h1>`)**: Variable DM Sans (`weight: 450`, `-0.038em` to `-0.044em`, `lh: 1.02–1.05`, `max-width: 14–15ch`, natural wrapping):
  - Mobile: `clamp(2.75rem, 10vw, 4.5rem)` (`top: 112–148px`, `bottom: 40–64px`)
  - Tablet: `clamp(3.25rem, 7vw, 5.75rem)`
  - Desktop: `clamp(4rem, 7.6vw, 9.25rem)` (`top: 172–232px`, `bottom: 76–108px`)
- **List View Rows (`>= 768px`)**: Subtle uppercase `PROJECT` / `CATEGORY` column header (`11px`, `0.08em`, `YEAR` omitted until verified), row `min-height: 136–180px`, project title `clamp(2.125rem, 4.35vw, 4.875rem)`, opposing hover shift (`-14px` / `+8px`), floating `400×300px` preview + `84px` Electric Blue `"View"` cursor.
- **Grid View Cards (`>= 768px` 2-col; `< 768px` 1-col)**: `column-gap: 40–84px`, `row-gap: 68–112px`, `4:3` architectural matte frame with subtle overflow-clipped hover zoom (`1.045`), prominent title (`clamp(1.75rem, 2.7vw, 2.625rem)`), hairline rule, primary category, and `"View"` cursor directly on hover (zero floating preview duplicate).

---

## 3. Prompt 16 verification

- **10+ Viewports (`320px`–`2560px` + `844×390` landscape) + Live Dynamic Resize**: `0px` horizontal overflow, natural wrapping pills on mobile, view switcher hidden below `768px`, crisp single-line `AI Voice Calling Agent` fit, and clean resize preview reset.
- **Lighthouse (Desktop & Mobile Navigation)**: **100** Accessibility · **100** Best Practices · **100** SEO · **100** Agentic Browsing (**53 / 53 passed, 0 failed**).
- **Chrome Performance Trace (`/work`)**: **LCP `285 ms`**, **INP `143 ms`**, **CLS `0.00`**, `0` console errors, `0` GSAP warnings.

## 4. Returning from a case study

The archive keeps its existing heading, category controls and list/grid layouts. A responsive end inset gives the desktop view buttons clearance from the floating menu while the toolbar crosses it. The project's All work link restores the originating valid category and view and the position that was visible on departure. This holds across subsequent case-study navigation in the same browsing session. Direct arrivals to a case study get the canonical archive link. The shared route curtain covers the project entry and return. See the [Phase 4 archive audit](./WORK_EXPERIENCE_AUDIT.md) for current evidence and screenshots.
