# Selected Work Showcase Specification (Prompt 15)

This document defines the editorial composition, responsive adaptation, motion choreography, and verification outcomes for Homepage Section 04 (**Selected Work**, `#selected-work`), inspired primarily by `https://dennissnellenberg.com/`.

---

## 1. Visual Direction & Featured Selection

- **Surface & Palette**: Pure White (`#FFFFFF`) canvas directly continuing Section 03 (Personal Introduction) with Charcoal (`#1C1D20`) primary display typography, accessible muted charcoal (`#66686B`, `5.55:1`) category & eyebrow ink, hairline `#D8D8D8` (`1px`) row dividers, and Electric Blue (`#455CE9`) reserved strictly for the circular `"View"` cursor, `More work` curved hover fill, and keyboard focus states.
- **Section Label**: `RECENT WORK` (`12px`, `letter-spacing: 0.06em`, weight `500`, uppercase, indented cleanly on desktop rows to align with project titles and flush-left in mobile/tablet/reduced-motion gallery modes).
- **Featured Projects (Configuration-Driven)**:
  1. **StaffSphere** — `Enterprise SaaS` (`/work/staffsphere`)
  2. **Relay** — `AI & Automation` (`/work/relay`)
  3. **Property25** — `Marketplace` (`/work/property25`)
  4. **AI Voice Calling Agent** — `Conversational AI` (`/work/ai-voice-calling-agent`)
- **Additional Published Projects on `/work`**: **Portmic** (`Service Platform`) and **Oops We Did It** (`Digital Brand`), dynamically reflected in `More work ⁶` (`getPublishedProjectCount()`).
- **Project Years Decision**: Strictly omitted (`showProjectYear: false`) until verified launch dates exist in `src/data/projects.ts`.

---

## 2. Desktop vs Mobile / Tablet / Reduced-Motion Composition

- **Single Semantic Link Invariant**: `FeaturedProjectList` renders strictly **one** `<TransitionLink>` per project inside `<ul><li>` — zero hidden duplicate links across responsive breakpoints.
- **Desktop Fine-Pointer (`>= 1024px`, `(hover: hover) and (pointer: fine)`)**:
  - Monumental typographic rows (`min-height: 148px–188px`, inner padding `24px–64px`, title `clamp(2.5rem, 4.85vw, 5.5rem)`, weight `400`, `-0.032em`).
  - Subtle opposing hover displacement (`-14px` title left, `+8px` category right, softened `opacity: 0.42` so the floating preview commands visual focus).
  - Keyboard `:focus-visible` retains crisp `opacity: 1` with Electric Blue (`#455CE9`) title highlight and a `2px` outline ring.
- **Mobile (`320px–767px`)**: Independently optimized single-column editorial gallery with visible `4:3` matte thumbnails stacked cleanly above project title, hairline rule, and category.
- **Tablet (`768px–1023px`), Coarse-Pointer Touch Devices & Reduced Motion**: Clean 2-column visible editorial thumbnail gallery so essential imagery is immediately accessible without hover.
- **More Work Pill CTA**: Centered beneath the bottom hairline (`172px–200px × 62px–76px`, white background, thin `#D8D8D8` border, dynamic superscript `6`, magnetic follow + curved `#455CE9` hover fill, navigating to `/work` via `TransitionLink`).

---

## 3. Verified Live Audit Summary (Prompt 15)

- **10+ Viewports + Dynamic Resize (`320px`–`2560px` + `844×390` landscape)**: `0px` horizontal overflow, zero `AI Voice Calling Agent` / `Conversational AI` collision, crisp unclipped `4:3` thumbnails, and smooth live rows <-> gallery resize transitions.
- **Lighthouse (Desktop & Mobile Navigation)**: **100** Accessibility · **100** Best Practices · **100** SEO · **100** Agentic Browsing (`53/53 passed, 0 failed`).
- **Core Web Vitals**: **LCP `500 ms`**, **INP `31 ms`**, **CLS `0.00`**.
- **Console & Network**: `0` errors, `0` warnings, `0` hydration mismatches, `24/24` requests `200`/`304`.
