# Personal Introduction Architecture (Prompt 14)

This document details the engineering architecture, transform-layer isolation, responsive GSAP SplitText line reveals, curved circular background fill, and accessibility design of Homepage Section 03 (**Personal Introduction**, `#introduction`).

---

## 1. Component & Module Topology

| Layer               | File                                               | Responsibility                                                                                             |
| ------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| **Config**          | `src/config/homepage.ts`                           | Centralized `homepageIntroductionConfig` (copy, href, optional label) & `homepageIntroductionMotionConfig` |
| **Pure GSAP Lib**   | `src/lib/animations/introduction.ts`               | `createIntroductionReveal`, `createButtonScrollParallax`, `attachCurvedCircleFill`                         |
| **Hooks**           | `src/hooks/useIntroductionAnimation.ts`            | Coordinates font wait, unified GSAP reveal timeline, and isolated desktop ScrollTrigger parallax           |
| **Hooks**           | `src/hooks/useResponsiveTextLines.ts`              | Lightweight resize-aware rendered line count observer (zero per-frame measurement)                         |
| **Shared CTA**      | `src/components/shared/CircularMagneticButton.tsx` | Reusable magnetic circular CTA with GSAP curved dome fill, `TransitionLink`, and `CursorTarget`            |
| **Section Wrapper** | `src/components/home/HomeIntroduction.tsx`         | Pure White (`#FFFFFF`) editorial section coordinating layout, semantic heading, and motion hooks           |
| **Subcomponents**   | `src/components/home/IntroductionStatement.tsx`    | Semantic `<h2>` primary editorial statement + optional restrained uppercase eyebrow (off by default)       |
| **Subcomponents**   | `src/components/home/IntroductionDescription.tsx`  | Concise supporting paragraph in accessible muted charcoal (`#66686B`)                                      |
| **Subcomponents**   | `src/components/home/IntroductionActions.tsx`      | Isolated scroll-parallax & reveal-entrance wrappers around `AboutMeButton`                                 |
| **Subcomponents**   | `src/components/home/AboutMeButton.tsx`            | Homepage flagship circular Charcoal (`#1C1D20`) -> Electric Blue (`#455CE9`) link to `/about`              |
| **Styles**          | `src/styles/introduction.css`                      | Fluid asymmetric grid, editorial typography scale, semantic button variants & reduced-motion rules         |
| **Dev Playground**  | `src/app/design-system/IntroductionPlayground.tsx` | Section 32 dev-only verification harness (HTTP `404` in production)                                        |

---

## 2. Strict Transform Layer Isolation (Zero Competing Transforms)

The circular `About me` CTA separates every animated transform onto its own dedicated DOM layer so scroll parallax, magnetic follow, curved hover fill, and inner text offset never collide:

1. **Scroll Parallax Layer** (`[data-intro-parallax-wrapper]`): Exclusive GSAP `ScrollTrigger` vertical `y` scrub (`+26px` -> `-26px`, `scrub: 0.75`, fine-pointer desktops only; disabled on touch & reduced motion).
2. **Reveal Entrance Layer** (`[data-intro-action-reveal]`): One-time section entrance `y` + `opacity` cleared immediately upon completion (`clearProps: "transform,opacity"`).
3. **Magnetic Physics Layer** (`<Magnetic preset="strong">`): Stationary outer hit box + GSAP `quickTo` visual container (`x/y`, max `22px`, return `0.62s`, disabled on touch & reduced motion).
4. **Curved Background Fill Layer** (`[data-curved-fill-layer]` inside `<TransitionLink>`): Oversized `150% × 150%` circular dome (`border-radius: 50%`) sweeping upward `yPercent: 106 -> 0` on enter (`0.5s`, `power3.inOut`) and exiting upward `0 -> -106` on leave (`0.46s`, `power3.inOut`), resetting silently below once hidden. Explicitly clears CSS transform (`transform: none`) under `[data-curved-fill="gsap"]` and zeroes `x: 0, y: 0` inside GSAP to prevent browser pixel-matrix double-offsetting.
5. **Inner Text Parallax Layer** (`[data-magnetic-inner]`): Independent subtle label offset (`innerStrength: 0.18`, max `~12px`).

---

## 3. Unified Reveal Timeline & Responsive Line Splitting

- **Single Coordinated Timeline**: `createIntroductionReveal` creates one GSAP timeline per section mount:
  - Uses GSAP 3.15 `SplitText.create(statement, { type: "lines", mask: "lines", autoSplit: true, aria: "none" })` after `waitForFontsReady()`.
  - Animates split lines upward from `yPercent: 110 -> 0` (`duration: 0.85s`, `stagger: 0.085s`, `ease: "power3.out"`) inside overflow-clipped masks cushioned with `0.08em` bottom padding so descenders (`g`, `p`, `y`) never clip.
  - Reveals the supporting paragraph at `t = 0.14s` (`y: 22 -> 0`, `opacity: 0 -> 1`, `duration: 0.72s`) and action wrapper at `t = 0.22s`.
- **Resilience Guarantees**:
  - **SSR & No-JS / Failure Safety**: Raw semantic `<h2>` and `<p>` render at full opacity before JS runs; `try/catch` ensures content stays visible if animation init fails.
  - **Resize & Orientation Safety**: Post-reveal `autoSplit` resizes settle lines immediately (`hasRevealed = true`) so visible text never flickers hidden.
  - **Keyboard & Anchor Safety**: A passive `focusin` listener on the section immediately plays the timeline if a keyboard user tabs straight to `About me` before crossing `top 80%`. Fast scrolls and Back/Forward history restoration are safeguarded via `fastScrollEnd: true` and initial viewport checks.

---

## 4. Hero-to-Introduction & Selected Work Flow

- **Top Boundary**: Flows seamlessly in natural document order from `#999D9E` neutral grey hero (`HomeHero`) directly onto Pure White (`#FFFFFF`) with zero artificial pinning, zero scroll hijacking, and zero dividing border.
- **Bottom Boundary**: Preserves clean white canvas and generous bottom padding (`76px`–`172px`) flowing naturally into the upcoming Section 04 (Selected Work, Prompt 15).
- **Optional Section Label Decision**: Evaluated against Dennis Snellenberg's homepage minimalism and intentionally omitted by default (`showSectionLabel: false`), while remaining toggleable via centralized config and dev Section 32 playground.
